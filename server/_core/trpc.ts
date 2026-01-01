import { NOT_ADMIN_ERR_MSG, UNAUTHED_ERR_MSG } from '@shared/const';
import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import type { TrpcContext } from "./context";
import { ENV } from "./env";
import type { User } from "../../drizzle/schema";

const t = initTRPC.context<TrpcContext>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;

// Utilisateur démo pour le mode sans authentification
const DEMO_USER: User = {
  id: 0,
  openId: "demo-user",
  name: "Utilisateur Invité",
  email: "demo@sci.ma",
  loginMethod: "demo",
  role: "admin",
  organismeId: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

const requireUser = t.middleware(async opts => {
  const { ctx, next } = opts;

  // Mode démo : utiliser un utilisateur fictif si pas d'authentification
  if (ENV.demoMode && !ctx.user) {
    return next({
      ctx: {
        ...ctx,
        user: DEMO_USER,
      },
    });
  }

  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }

  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
    },
  });
});

export const protectedProcedure = t.procedure.use(requireUser);

export const adminProcedure = t.procedure.use(
  t.middleware(async opts => {
    const { ctx, next } = opts;

    // Mode démo : utiliser un utilisateur admin fictif si pas d'authentification
    if (ENV.demoMode && !ctx.user) {
      return next({
        ctx: {
          ...ctx,
          user: DEMO_USER,
        },
      });
    }

    if (!ctx.user || ctx.user.role !== 'admin') {
      throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }

    return next({
      ctx: {
        ...ctx,
        user: ctx.user,
      },
    });
  }),
);
