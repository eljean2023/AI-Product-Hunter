import type { Metadata } from "next";
import { prisma } from "../../../../lib/prisma";
import { hashToken } from "../../../../lib/auth/tokens";
import { resolveInitialLocale } from "../../../../lib/locale/detectLocale";
import { AcceptInviteForm } from "./accept-invite-form";

export const metadata: Metadata = {
  title: "Join Your Team — AI Sales Assistant",
};

export default async function AcceptInvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const { locale: initialLocale, wasExplicit } = await resolveInitialLocale();

  const invite = await prisma.teamMember.findFirst({
    where: { inviteTokenHash: hashToken(token), status: "INVITED", inviteTokenExpiresAt: { gt: new Date() } },
    select: { email: true, company: { select: { name: true } } },
  });

  return (
    <AcceptInviteForm
      token={token}
      email={invite?.email ?? null}
      companyName={invite?.company.name ?? null}
      initialLocale={initialLocale}
      wasExplicitLocale={wasExplicit}
    />
  );
}
