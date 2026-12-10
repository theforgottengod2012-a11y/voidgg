const { SlashCommandBuilder } = require('discord.js');

const featureSlash = [
  new SlashCommandBuilder().setName('staffroster').setDescription('Show configured staff ranks and activity status.')
    .addRoleOption(option => option.setName('role').setDescription('Filter by a staff rank')),
  new SlashCommandBuilder().setName('staffhealth').setDescription('Audit staff roles, channels, permissions, and rank consistency.'),
  new SlashCommandBuilder().setName('setup').setDescription('Show the VOID setup checklist.'),
  new SlashCommandBuilder().setName('config').setDescription('Review VOID server configuration.')
    .addSubcommand(command => command.setName('show').setDescription('Show current bot configuration'))
    .addSubcommand(command => command.setName('reset').setDescription('Reset bot configuration to defaults; requires confirmation')
      .addBooleanOption(option => option.setName('confirm').setDescription('Confirm reset').setRequired(true)))
].map(command => command.toJSON());

module.exports = { featureSlash };
