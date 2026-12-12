/** @type {import('next').NextConfig} */
const permitted=(process.env.VIDPRO_FRAME_ANCESTORS||'').split(',').map(s=>s.trim()).filter(Boolean);
for(const origin of permitted){if(!/^https?:\/\/(?:\*\.)?[a-zA-Z0-9.-]+(?::\d+)?$/.test(origin))throw new Error('Invalid VIDPRO_FRAME_ANCESTORS origin');}
module.exports={poweredByHeader:false,reactStrictMode:false,async headers(){return [
 {source:'/:path*',headers:[{key:'X-Content-Type-Options',value:'nosniff'},{key:'Referrer-Policy',value:'strict-origin-when-cross-origin'}]},
 ...['/','/demo','/docs','/library'].map(source=>({source,headers:[{key:'Content-Security-Policy',value:"frame-ancestors 'self'"}]})),
 ...(permitted.length?[{source:'/embed/:path*',headers:[{key:'Content-Security-Policy',value:"frame-ancestors 'self' "+permitted.join(' ')}]}]:[])
]}};
