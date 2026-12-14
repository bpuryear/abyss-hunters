import numpy as np, subprocess, re, ast,math
from pathlib import Path
from functools import reduce
def table(s):
 return np.array(ast.literal_eval(re.sub(r'//.*','',s.split('export const swell=')[1].split('const sinc')[0]).strip()),float)
old=table(subprocess.check_output(['git','show','462eabe:float.js'],text=True))
current=table(Path('float.js').read_text())
print('Surface statistics for 0.42 vs working float.js; storm 1. Times real-time at 1x. No video or GPU measurements.')
for label,tab in [('0.42',old),('new',current)]:
 x,z,a,w=tab.T
 k=np.hypot(x,z)
 print('\n',label)
 print('wave lengths m',np.round(2*np.pi/k,2),'dispersion relative error %',np.round(100*(w/np.sqrt(9.81*k)-1),2))
 print('height RMS m',np.round(np.linalg.norm(a)*3/np.sqrt(2),4),'slope RMS',np.round(np.linalg.norm(a*k)*3/np.sqrt(2),4))
 print('exact coefficient period s',2*np.pi*1000/reduce(math.gcd,np.rint(w*1000).astype(int)))
 angles=np.arange(180)*np.pi/180
 for signal,power in [('height',a*a),('gradient',a*a*k*k)]:
  P=power/power.sum()
  print(signal,'strongest power share',round(max(P),4),'effective #components',round(1/np.sum(P*P),2))
  radii=np.arange(20,150.01,.25)
  R=sum(p*np.cos((np.cos(angles)*kx+np.sin(angles)*kz)[:,None]*radii) for p,kx,kz in zip(P,x,z))
  peak=np.unravel_index(R.argmax(),R.shape)
  print(' normalized spatial ACF over 20-150m (0.25m x 1deg), peak %.4f at %.2fm / %ddeg; %% grid >.8 %.3f, >.95 %.4f'%(R[peak],radii[peak[1]],peak[0],100*np.mean(R>.8),100*np.mean(R>.95)))
  ts=np.arange(3,120,.01)
  T=sum(p*np.cos(u*ts) for p,u in zip(P,w))
  print(' normalized temporal ACF peak 3-120s %.4f at %.2fs'%(T.max(),ts[T.argmax()]))
 for name,length,beam in [('Puffin',42,11),('Fjord',148,22),('Kelda',162,21)]:
  m=np.cos(angles[:,None]);n=np.sin(angles[:,None])
  weights=3*a*np.sinc(.8*beam*(m*x-n*z)/(2*np.pi))*np.sinc(.88*length*(n*x+m*z)/(2*np.pi))
  rms=np.linalg.norm(weights,axis=1)/np.sqrt(2)
  print(name,'exact phase-averaged heave m across 180 headings, RMS %.3f min %.3f max %.3f, abs upper bound %.3f'%(np.mean(rms**2)**.5,rms.min(),rms.max(),abs(weights).sum(axis=1).max()))
 ts=np.arange(0,180,.05)
 for Gx,Gy in [(2400,7730),(-3000,8948)]:
  sea=3*sum(h*np.sin(Gx*kx-Gy*kz+t*ts) for kx,kz,h,t in tab)
  spar=3*sum(h*np.sin(Gx*kx-Gy*kz+t*ts) for kx,kz,h,t in old[:2])
  print('old spar minus surface (x,y)',Gx,Gy,'RMS %.3fm, max abs %.3fm'%(np.mean((spar-sea)**2)**.5,np.max(abs(spar-sea))))
  if label=='new':
   yaw=np.radians(-36)
   cs,sn=np.cos(yaw),np.sin(yaw)
   factors=np.sinc(.8*2.8*(cs*x-sn*z)/(2*np.pi))*np.sinc(.88*2.8*(sn*x+cs*z)/(2*np.pi))
   new_spar=3*sum(f*h*np.sin(Gx*kx-Gy*kz+t*ts) for f,(kx,kz,h,t) in zip(factors,tab))
   print('new floatPose 2.8m spar minus surface RMS %.3fm, max abs %.3fm'%(np.mean((new_spar-sea)**2)**.5,np.max(abs(new_spar-sea))))
