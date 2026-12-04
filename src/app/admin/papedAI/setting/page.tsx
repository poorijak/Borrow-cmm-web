import SettingHeader from "@/feature/admin/paped-ai/components/setting-header";
import SettingContent from "@/feature/admin/paped-ai/components/setting-content";
import { getUser } from "@/feature/users/server/user";
import { ROLES } from "@/feature/users/types";

export default async function PapedAiSettingPage() {
  const canManage = (await getUser())?.role === ROLES.ADMIN;
  return (
    <div className="space-y-5">
      <SettingHeader />
      <SettingContent canManage={canManage} />
    </div>
  );
}
