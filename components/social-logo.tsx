import Image from "next/image";

const logos = {
  // Original 公众号 badge from the account selector on https://mp.weixin.qq.com/
  wechat: { src: "/images/social/wechat-official-accounts.png", width: 86, height: 86 },
  // Original header wordmark from https://www.xiaohongshu.com/explore
  xiaohongshu: { src: "/images/social/xiaohongshu.png", width: 205, height: 96 },
};

export default function SocialLogo({ platform }: { platform: keyof typeof logos }) {
  const height = platform === "wechat" ? "1.4em" : "1.2em";
  return <Image {...logos[platform]} alt="" style={{ height, width: "auto" }} unoptimized draggable={false} />;
}
