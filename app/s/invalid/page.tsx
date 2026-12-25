import type { Metadata } from "next";
import InvalidShare from "./invalid-share";
import "../../admin/admin.css";

export const metadata: Metadata = {
  title: "分享链接已失效 · 彼山",
  description: "",
  robots: { index: false, follow: false },
};

export default function InvalidSharePage() {
  return <InvalidShare />;
}
