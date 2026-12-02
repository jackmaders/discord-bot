import type { APIInteraction, APIInteractionGuildMember } from "discord-api-types/v10";

import { ApplicationError } from "@/shared/errors/application-error.ts";

/**
 * Checks whether a Discord guild member's bitfield permissions include a given flag.
 *
 * @param permissionsBitfield - Stringified integer permission bitfield from Discord.
 * @param flag - Permission flag bit from `PermissionFlagsBits`.
 *
 * @returns True when the bitfield includes the flag.
 */
export function hasPermission(permissionsBitfield: string | undefined, flag: bigint) {
  if (!permissionsBitfield) {
    return false;
  }
  try {
    return (BigInt(permissionsBitfield) & flag) === flag;
  } catch {
    return false;
  }
}

/**
 * Checks whether a guild member holds a specific role ID.
 *
 * @param member - Discord interaction guild member payload.
 * @param roleId - Target Discord role snowflake ID.
 *
 * @returns True when the member has the role.
 */
export function hasRole(member: APIInteractionGuildMember | undefined, roleId: string) {
  if (!member) {
    return false;
  }
  return member.roles.includes(roleId);
}

/**
 * Ensures an interaction was invoked inside a guild and returns `{ guildId, member }`.
 *
 * @param interaction - Incoming Discord interaction.
 *
 * @returns Guild ID and member payload.
 */
export function requireGuildContext(interaction: APIInteraction) {
  if (!interaction.guild_id || !interaction.member) {
    throw new ApplicationError("GUILD_ONLY", "This command can only be used inside a server.", 403);
  }
  return {
    guildId: interaction.guild_id,
    member: interaction.member,
  };
}

/**
 * Ensures the invoking guild member has either a required permission flag or role ID.
 *
 * @param options - Interaction and permission/role requirements.
 *
 * @returns Guild ID and member payload.
 */
export function requirePermissionOrRole(options: {
  interaction: APIInteraction;
  permission?: bigint;
  roleId?: string;
}) {
  const context = requireGuildContext(options.interaction),
    permitted =
      (options.permission !== undefined &&
        hasPermission(context.member.permissions, options.permission)) ||
      (options.roleId !== undefined && hasRole(context.member, options.roleId));

  if (!permitted) {
    throw new ApplicationError("FORBIDDEN", "You do not have permission to use this command.", 403);
  }

  return context;
}
