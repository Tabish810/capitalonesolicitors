import {Eyebrow} from '@/components/shared';
import type {Metadata} from 'next';
export const metadata:Metadata={robots:{index:false,follow:false}};
export default function NotFound(){return <main id="main-content" className="not-found"><div className="container"><Eyebrow>Page not found · 404</Eyebrow><h1>Let’s find your<br/>way back.</h1><p>The page you’re looking for may have moved. Explore our services or contact the team for help.</p><div className="hero-actions"><a href="/" className="button">Return home</a><a href="/services/" className="underlined">Explore our services</a></div></div></main>}
