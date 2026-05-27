import { redirect } from "next/navigation";

export default function LegacyAdminSignInPage() {
  redirect("/admin/login/sign-in");
}
