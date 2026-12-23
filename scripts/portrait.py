"""Traces the outline of client/public/me.jpeg and saves its Fourier series.

Run from the project root after changing the photo (plain, light background):
    pip install opencv-python-headless numpy && python scripts/portrait.py
"""
import cv2, numpy as np, json
im=cv2.imread('client/public/me.jpeg'); h,w=im.shape[:2]
# GrabCut seeded from tone + saturation, so the wall shadow stays background.
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV); L=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
fg=((L<110)|(hsv[...,1]>70)).astype(np.uint8)
fg=cv2.morphologyEx(fg,cv2.MORPH_CLOSE,np.ones((15,15)))
fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,np.ones((9,9)))
m=np.full((h,w),cv2.GC_BGD,np.uint8)
m[cv2.dilate(fg,np.ones((25,25)))>0]=cv2.GC_PR_BGD
m[fg>0]=cv2.GC_PR_FGD
m[cv2.erode(fg,np.ones((25,25)))>0]=cv2.GC_FGD
cv2.grabCut(im,m,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK)
mask=((m==1)|(m==3)).astype(np.uint8)
mask=cv2.morphologyEx(mask,cv2.MORPH_OPEN,np.ones((7,7)))
mask=cv2.erode(mask,np.ones((3,3)))
CUT=1040
mask[CUT:]=0
cs,_=cv2.findContours(mask,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
c=max(cs,key=cv2.contourArea)[:,0,:].astype(float)
# push the flat bottom edge below the visible crop so its ringing is hidden
b=c[:,1]>=CUT-2; c[b,1]=CUT+90
d=np.r_[0,np.cumsum(np.hypot(*np.diff(np.r_[c,c[:1]],axis=0).T))]
n=1024; t=np.linspace(0,d[-1],n,endpoint=False); cc=np.r_[c,c[:1]]
z=np.interp(t,d,cc[:,0])+1j*np.interp(t,d,cc[:,1])
F=np.fft.fft(z)/n; f=np.fft.fftfreq(n,1/n).astype(int)
o=[i for i in np.argsort(-abs(F)) if f[i]!=0][:240]
json.dump({"center":[round(F[0].real,1),round(F[0].imag,1)],"terms":[[int(f[i]),round(F[i].real,2),round(F[i].imag,2)] for i in o]},open('client/src/garden/portrait.json','w'),separators=(',',':'))
cv2.imwrite('client/public/portrait.webp',im[:1010],[cv2.IMWRITE_WEBP_QUALITY,86])
