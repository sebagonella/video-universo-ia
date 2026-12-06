import puppeteer from 'puppeteer-core';
const variants = {
  'angle-gl': ['--use-angle=gl','--enable-gpu','--ignore-gpu-blocklist'],
  'angle-gl-egl': ['--use-angle=gl-egl','--enable-gpu','--ignore-gpu-blocklist'],
  'angle-vulkan': ['--use-angle=vulkan','--enable-features=Vulkan','--enable-gpu','--ignore-gpu-blocklist'],
  'default': [],
};
for (const [name,args] of Object.entries(variants)) {
  let b;
  try {
    b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:true, args:['--no-first-run','--hide-scrollbars',...args]});
    const p = await b.newPage();
    const r = await p.evaluate(()=>{
      const c=document.createElement('canvas'); const gl=c.getContext('webgl2');
      if(!gl) return 'no webgl2';
      const e=gl.getExtension('WEBGL_debug_renderer_info');
      return [gl.getParameter(e.UNMASKED_RENDERER_WEBGL), gl.getParameter(gl.MAX_TEXTURE_SIZE), !!gl.getExtension('EXT_color_buffer_float'), !!gl.getExtension('EXT_color_buffer_half_float'), gl.getParameter(gl.MAX_SAMPLES), !!gl.getExtension('EXT_texture_filter_anisotropic')].join(' | ');
    });
    console.log(name,'=>',r);
  } catch(e){ console.log(name,'ERR',e.message.slice(0,200)); }
  finally { if(b) await b.close(); }
}
