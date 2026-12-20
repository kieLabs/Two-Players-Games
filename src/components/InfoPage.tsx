import type { ReactNode } from "react";

type Props = { eyebrow: string; title: string; children: ReactNode };
const HOME = "/Two-Players-Games/";

export default function InfoPage({ eyebrow, title, children }: Props) {
  return <main className="portal-shell"><header className="site-header"><a className="wordmark" href={HOME}><span className="wordmark-icon">G</span><span>Gamerkie <b>Present</b></span></a><a className="header-cta" href={`${HOME}#games`}>Play games <span>↗</span></a></header><article className="content-page"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{children}<a className="back-link" href={HOME}>← Back to Two Players Game</a></article><footer className="site-footer"><div className="footer-brand"><span className="wordmark-icon">G</span><b>Two Players Game</b><span>Gamerkie Present</span></div><div className="footer-links"><a href={`${HOME}about/`}>About</a><a href={`${HOME}contact/`}>Contact</a><a href={`${HOME}privacy-policy/`}>Privacy Policy</a><a href={`${HOME}terms/`}>Terms</a><a href={`${HOME}guide/`}>Player Guide</a><a href="mailto:support@gamerkie.com">support@gamerkie.com</a></div></footer></main>;
}
