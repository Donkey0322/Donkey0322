"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import type { ComponentProps, ReactNode } from "react";

import Curtain from "@/components/pond/Curtain";

interface Navigation {
  href: string;
  from: string;
  navigating: boolean;
}

const StartCurtain = createContext<(href: string) => boolean>(() => false);

function CurtainDialog({
  opening,
  advance,
}: {
  opening: boolean;
  advance: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const node = dialog.current;
    node?.showModal();
    return () => node?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      data-page-curtain=""
      aria-label="Changing pages"
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden border-0 bg-transparent p-0 backdrop:bg-transparent"
      onCancel={(event) => event.preventDefault()}
    >
      <Curtain
        opening={opening}
        advance={() => {
          if (opening) dialog.current?.close();
          advance();
        }}
      />
    </dialog>
  );
}

export function CurtainNavigation({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [navigation, setNavigation] = useState<Navigation | null>(null);
  const opening = !!navigation?.navigating && pathname !== navigation.from;

  function start(href: string) {
    if (navigation) return true;
    if (
      new URL(href, location.href).pathname === pathname ||
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.querySelector("main[data-paused=true]")
    )
      return false;
    setNavigation({ href, from: pathname, navigating: false });
    return true;
  }

  function advance() {
    if (!navigation) return;
    if (opening) {
      setNavigation(null);
      document.querySelector("main")?.focus({ preventScroll: true });
    } else if (!navigation.navigating) {
      setNavigation({ ...navigation, navigating: true });
      router.push(navigation.href);
    }
  }

  return (
    <StartCurtain.Provider value={start}>
      {children}
      {navigation && <CurtainDialog opening={opening} advance={advance} />}
    </StartCurtain.Provider>
  );
}

export default function CurtainLink({
  href,
  ...props
}: Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & {
  href: string;
}) {
  const start = useContext(StartCurtain);
  return (
    <Link
      {...props}
      href={href}
      onNavigate={(event) => {
        if (start(href)) event.preventDefault();
      }}
    />
  );
}
