import type { APIInteraction } from "discord-api-types/v10";

import {
  hasPermission,
  hasRole,
  requireGuildContext,
  requirePermissionOrRole,
} from "@/shared/auth/guards.ts";
import { ApplicationError } from "@/shared/errors/application-error.ts";

const MANAGE_GUILD_BIT = 32n,
  guildInteraction = {
    guild_id: "guild-1",
    member: {
      permissions: String(MANAGE_GUILD_BIT),
      roles: ["role-mod"],
    },
  } as unknown as APIInteraction;

describe("auth guards", () => {
  it("checks permissions and roles safely", () => {
    expect(hasPermission(undefined, MANAGE_GUILD_BIT)).toBe(false);
    expect(hasPermission("not-a-bigint", MANAGE_GUILD_BIT)).toBe(false);
    expect(hasPermission(String(MANAGE_GUILD_BIT), MANAGE_GUILD_BIT)).toBe(true);
    expect(hasRole(undefined, "role-mod")).toBe(false);
    expect(hasRole(guildInteraction.member, "role-mod")).toBe(true);
  });

  it("enforces guild context and permission or role", () => {
    expect(requireGuildContext(guildInteraction).guildId).toBe("guild-1");
    expect(() => requireGuildContext({} as APIInteraction)).toThrow(ApplicationError);
    expect(
      requirePermissionOrRole({
        interaction: guildInteraction,
        permission: MANAGE_GUILD_BIT,
      }).guildId,
    ).toBe("guild-1");
    expect(
      requirePermissionOrRole({
        interaction: guildInteraction,
        roleId: "role-mod",
      }).guildId,
    ).toBe("guild-1");
    expect(() =>
      requirePermissionOrRole({
        interaction: guildInteraction,
        roleId: "role-admin",
      }),
    ).toThrow(ApplicationError);
  });
});
