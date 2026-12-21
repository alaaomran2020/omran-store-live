import { useEffect } from "react";

/**
 * تفعيل روابط الـhash بعد ما الصفحة تترندر.
 *
 * المتجر SPA: لما المستخدم يفتح "/#branches" أو "/products#b2b" من القائمة،
 * المتصفح بيحاول ينزل للعنصر قبل ما React يرسم المحتوى، فمكانش بيلاقيه
 * والضغطة كانت بتخلي المستخدم في أول الصفحة. الكومبوننت ده بيدور على الهدف
 * كام مرة قصيرة بعد التحميل وبعد أي تغيير في الـhash، وينزل عليه.
 */
const RETRY_DELAYS = [0, 60, 150, 300, 600, 1000, 1500];

export function HashScroll() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    let timers: number[] = [];

    const scrollToHash = () => {
      timers.forEach(timer => window.clearTimeout(timer));
      const hash = window.location.hash.replace(/^#/, "");
      if (!hash) return;
      const id = decodeURIComponent(hash);
      timers = RETRY_DELAYS.map(delay =>
        window.setTimeout(() => {
          const target = document.getElementById(id);
          if (!target) return;
          target.scrollIntoView?.({ block: "start" });
        }, delay),
      );
    };

    scrollToHash();
    window.addEventListener("hashchange", scrollToHash);
    return () => {
      timers.forEach(timer => window.clearTimeout(timer));
      window.removeEventListener("hashchange", scrollToHash);
    };
  }, []);

  return null;
}

export default HashScroll;
