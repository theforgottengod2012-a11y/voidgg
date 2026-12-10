const { PermissionFlagsBits } = require('discord.js');
const { getConfig, logAction } = require('../utils/config');
const { embed, success, failure } = require('../utils/embeds');
const { handleStaffHealth } = require('./staff-health');

const CORE_COMMANDS = new Set([
  'modstats', 'tz', 'staffrole', 'promote', 'demote', 'strip',
  'inrole', 'roleposition', 'rolereposition', 'staffroster', 'staffhealth'
]);

function reply(ctx, payload) {
  if (ctx.interaction) {
    if (ctx.interaction.deferred || ctx.interaction.replied) return ctx.interaction.editReply(payload);
    return ctx.interaction.reply({ ...payload, flags: 64 });
  }
  return ctx.message.reply(payload);
}

function canManage(ctx) {
  return Boolean(
    ctx.member?.permissions?.has(PermissionFlagsBits.Administrator) ||
    ctx.member?.permissions?.has(PermissionFlagsBits.ManageGuild)
  );
}

async function handleManagerRoles(ctx) {
  if (!ctx.guild) return false;
  if (!canManage(ctx)) return reply(ctx, { embeds: [failure('Only administrators or members with Manage Server can change manager roles.')] });
  const action = ctx.interaction ? ctx.interaction.options.getSubcommand() : (ctx.args.shift() || 'list').toLowerCase();
  const config = await getConfig(ctx.guild.id);
  if (action === 'list') {
    const roles = config.managerRoleIds.map(id => ctx.guild.roles.cache.get(id)).filter(Boolean);
    return reply(ctx, { embeds: [embed('VOID manager roles', roles.length ? roles.map(role => `• <@&${role.id}>`).join('\n') : 'No manager roles configured.')] });
  }
  if (!['add', 'remove'].includes(action)) return reply(ctx, { embeds: [failure('Use list, add @role, or remove @role.')] });
  const role = ctx.interaction ? ctx.interaction.options.getRole('role') : ctx.guild.roles.cache.get((ctx.args.shift() || '').replace(/[<@&>]/g, ''));
  if (!role || role.id === ctx.guild.id || role.managed) return reply(ctx, { embeds: [failure('Choose a valid, non-managed server role.')] });
  const configured = config.managerRoleIds.includes(role.id);
  if ((action === 'add' && configured) || (action === 'remove' && !configured)) {
    return reply(ctx, { embeds: [failure(action === 'add' ? `${role.name} is already a manager role.` : `${role.name} is not a manager role.`)] });
  }
  config.managerRoleIds = action === 'add' ? [...config.managerRoleIds, role.id] : config.managerRoleIds.filter(id => id !== role.id);
  await config.save();
  await logAction(ctx.guild, ctx.user.id, null, `managerroles.${action}`, { roleId: role.id });
  return reply(ctx, { embeds: [success('Manager roles updated', `${action === 'add' ? 'Added' : 'Removed'} <@&${role.id}>.`)] });
}

async function handleFeature(ctx, name) {
  if (!ctx.guild) return false;
  if (name === 'staffhealth') return handleStaffHealth(ctx);
  if (name === 'managerroles') return handleManagerRoles(ctx);
  if (CORE_COMMANDS.has(name)) return false;

  if (name === 'help') {
    const description = [
      '**STAFF ACTIVITY**',
      '`$modstats view [@user]` · `$modstats history [@user]` · `$modstats leaderboard`',
      '`$staffroster [@role]` · `$staffhealth`',
      '', '**STAFF ROLES**',
      '`$staffrole add|remove|list|setorder/config`',
      '`$promote @member` · `$demote @member` · `$strip @member`',
      '', '**CONFIGURATION**',
      '`$modstats setup` · `$setup` · `$config`',
      '`$managerroles list|add|remove @role`',
      '', '**TIMEZONES**',
      '`$tz [timezone|@user|reset|list]`'
    ].join('\n');
    return reply(ctx, { embeds: [embed('VOID // command directory', description)] });
  }

  if (name === 'setup' || name === 'config') {
    const config = await getConfig(ctx.guild.id);
    if (!canManage(ctx)) return reply(ctx, { embeds: [failure('This command is restricted to server managers.')] });
    const description = [
      `Staff roles: ${config.staffRoleIds?.length || 0}`,
      `Manager roles: ${config.managerRoleIds?.length || 0}`,
      `Message channels: ${config.messageChannels?.length || 0}`,
      `Voice channels: ${config.voiceChannels?.length || 0}`,
      `Audit channel: ${config.auditChannelId ? `<#${config.auditChannelId}>` : 'not set'}`
    ].join('\n');
    return reply(ctx, { embeds: [embed(name === 'setup' ? 'VOID setup checklist' : 'VOID configuration', description)] });
  }

  return false;
}

async function executeBulkRole(interaction) {
  return interaction.reply({ embeds: [failure('Bulk role changes are not enabled. Use individual staff promotion and role commands.')], flags: 64 });
}

async function runScheduledTasks(client) {
  const { VoiceSession } = require('../models');
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
  await VoiceSession.updateMany({ active: true, updatedAt: { $lt: cutoff } }, { $set: { active: false } });
  if (client && process.env.NODE_ENV === 'development') console.log('[scheduler] Stale voice sessions closed.');
}

module.exports = { handleFeature, executeBulkRole, runScheduledTasks };
