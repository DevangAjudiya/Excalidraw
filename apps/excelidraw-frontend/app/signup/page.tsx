import { Suspense } from "react";
import { Authpage } from "@/component/Authpage";

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <Authpage isSignin={false} />
    </Suspense>
  );
}
