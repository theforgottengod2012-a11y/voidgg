const { PermissionFlagsBits, ChannelType } = require('discord.js');
const { getConfig } = require('../utils/config');
const { embed, success, failure } = require('../utils/embeds');

function reply(ctx, payload) {
  if (ctx.interaction) {
    if (ctx.interaction.deferred || ctx.interaction.replied) return ctx.interaction.editReply(payload);
    return ctx.interaction.reply({ ...payload, ephemeral: true });
  }
  return ctx.message.reply(payload);
}

async function handleStaffHealth(ctx) {
  const config = await getConfig(ctx.guild.id);
  const canManage = ctx.member?.permissions?.has(PermissionFlagsBits.Administrator)
    || ctx.member?.permissions?.has(PermissionFlagsBits.ManageGuild)
    || ctx.member?.roles?.cache?.some(role => config.managerRoleIds.includes(role.id));
  if (!canManage) return reply(ctx, { embeds: [failure('This diagnostic is restricted to server managers.')] });

  const issues = [];
  const notes = [];

  for (const roleId of config.staffRoleIds) {
    if (!ctx.guild.roles.cache.has(roleId)) issues.push(`Configured staff role missing: <@&${roleId}>`);
  }
  for (const channelId of config.messageChannels) {
    const channel = ctx.guild.channels.cache.get(channelId);
    if (!channel) issues.push(`Configured message channel missing: <#${channelId}>`);
  }
  for (const channelId of config.voiceChannels) {
    const channel = ctx.guild.channels.cache.get(channelId);
    if (!channel) issues.push(`Configured voice channel missing: <#${channelId}>`);
  }
  if (config.afkChannelId && !ctx.guild.channels.cache.has(config.afkChannelId)) {
    issues.push(`Configured AFK channel missing: <#${config.afkChannelId}>`);
  }

  const botMember = ctx.guild.members.me || await ctx.guild.members.fetchMe();
  if (!botMember.permissions.has(PermissionFlagsBits.ManageRoles)) issues.push('Bot is missing Manage Roles permission.');
  if (!botMember.permissions.has(PermissionFlagsBits.ViewChannel)) issues.push('Bot is missing View Channels permission.');

  const members = await ctx.guild.members.fetch();
  const inconsistent = [];
  for (const [, member] of members) {
    if (member.user.bot) continue;
    const ranks = config.staffRoleIds.filter(roleId => member.roles.cache.has(roleId));
    if (ranks.length > 1) inconsistent.push(`${member} holds ${ranks.length} staff ranks: ${ranks.map(id => `<@&${id}>`).join(', ')}`);
  }
  if (inconsistent.length) {
    issues.push(`${inconsistent.length} member(s) hold multiple staff ranks.`);
    notes.push(...inconsistent.slice(0, 15));
  }

  if (!config.staffRoleIds.length) issues.push('No staff hierarchy is configured.');
  if (!config.messageChannels.length) issues.push('No message channels are configured for tracking.');
  if (!config.voiceChannels.length) issues.push('No voice channels are configured for tracking.');
  if (!config.auditChannelId) notes.push('No audit-log channel is configured; actions are still stored in MongoDB.');

  const title = issues.length ? 'Staff system // issues found' : 'Staff system // healthy';
  const description = issues.length
    ? issues.map(issue => `• ${issue}`).join('\n')
    : 'No configuration issues were detected.';
  const extra = notes.length ? `\n\n**Details**\n${notes.join('\n')}` : '';
  const payload = issues.length
    ? { embeds: [embed(title, `${description}${extra}`)] }
    : { embeds: [success(title, `${description}${extra}`)] };
  return reply(ctx, payload);
}

module.exports = { handleStaffHealth };
