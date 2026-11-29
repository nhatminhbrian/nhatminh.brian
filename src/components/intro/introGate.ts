export const INTRO_KEY = 'brian_intro_seen';

/**
 * Runs in <head> before first paint. The intro plays once per session on any
 * route except /studio, unless reduced motion is requested. Otherwise
 * html[data-intro-skip] hides it instantly so nothing flashes.
 */
export const introGateScript = `try{var d=document.documentElement;if(location.pathname.indexOf('/studio')===0)d.dataset.routeStudio='1';if(location.pathname.indexOf('/collaborate')===0)d.dataset.routeFocus='1';if(location.pathname.indexOf('/studio')===0||sessionStorage.getItem('${INTRO_KEY}')||matchMedia('(prefers-reduced-motion: reduce)').matches)d.dataset.introSkip='1'}catch(e){document.documentElement.dataset.introSkip='1'}`;
