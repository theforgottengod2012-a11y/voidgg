const { SlashCommandBuilder } = require('discord.js');

const managerRoleSlash = new SlashCommandBuilder()
  .setName('managerroles')
  .setDescription('Configure roles allowed to manage VOID staff features.')
  .addSubcommand(command => command.setName('list').setDescription('List configured manager roles'))
  .addSubcommand(command => command.setName('add').setDescription('Allow a role to manage VOID staff features')
    .addRoleOption(option => option.setName('role').setDescription('Role to authorize').setRequired(true)))
  .addSubcommand(command => command.setName('remove').setDescription('Remove manager access from a role')
    .addRoleOption(option => option.setName('role').setDescription('Role to deauthorize').setRequired(true)))
  .toJSON();

module.exports = { managerRoleSlash };
