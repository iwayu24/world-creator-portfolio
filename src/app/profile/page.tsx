import { getProfile } from "@/lib/content";
import { SubPageShell } from "@/components/rpg-ui/SubPageShell";
import { ProfileClient } from "@/components/profile/ProfileClient";

export default function ProfilePage() {
  const profile = getProfile();

  return (
    <SubPageShell
      badge="GUILD HALL"
      title={`ギルド（${profile.title} ステータス）`}
      subtitle={profile.tagline}
    >
      <ProfileClient profile={profile} />
    </SubPageShell>
  );
}
