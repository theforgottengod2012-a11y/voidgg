const { SlashCommandBuilder } = require('discord.js');

const leaveSlash = new SlashCommandBuilder()
  .setName('staffleave')
  .setDescription('Request or manage a temporary staff leave.')
  .addSubcommand(subcommand => subcommand
    .setName('start')
    .setDescription('Start an auto-approved leave (up to 90 days)')
    .addStringOption(option => option.setName('start_date').setDescription('First leave day, YYYY-MM-DD').setRequired(true).setMaxLength(10))
    .addStringOption(option => option.setName('end_date').setDescription('Last leave day, YYYY-MM-DD').setRequired(true).setMaxLength(10))
    .addStringOption(option => option.setName('reason').setDescription('Short note for staff leads (optional)').setMaxLength(500)))
  .addSubcommand(subcommand => subcommand.setName('end').setDescription('End your active leave early'))
  .addSubcommand(subcommand => subcommand.setName('list').setDescription('List active and upcoming staff leaves'))
  .addSubcommand(subcommand => subcommand
    .setName('remove')
    .setDescription('Cancel a member’s leave (manager only)')
    .addUserOption(option => option.setName('user').setDescription('Staff member').setRequired(true)))
  .toJSON();

module.exports = { leaveSlash };
