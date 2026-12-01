/**
 * "Can this visitor see this portfolio?" – shared by the portfolio page and
 * the blog pages, so the rules live in ONE place.
 *
 *  - Owner banned by an admin → nobody sees it.
 *  - Published and not private → everyone.
 *  - Otherwise → only the owner.
 */
import "server-only";
import { cache } from "react";
import { findPortfolioByUsername, isPortfolioPublic } from "./portfolio";
import { getSession } from "./session";
import { findUserById } from "./users";

export const getVisiblePortfolio = cache(async (username: string) => {
  const portfolio = await findPortfolioByUsername(username);
  if (!portfolio) return null;

  const owner = await findUserById(portfolio.userId);
  if (!owner || owner.banned) return null;

  const isPublic = isPortfolioPublic(portfolio);
  const session = await getSession();
  const isOwner = session?.user.id === portfolio.userId;
  if (!isPublic && !isOwner) return null;

  return { portfolio, isPublic, isOwner };
});
