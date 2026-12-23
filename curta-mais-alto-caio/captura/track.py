import mediapipe as mp, cv2, numpy as np, sys
from mediapipe.tasks import python as P; from mediapipe.tasks.python import vision as V
f=sys.argv[1]; o=V.HandLandmarkerOptions(base_options=P.BaseOptions(model_asset_path='hand.task'),running_mode=V.RunningMode.VIDEO,num_hands=2,min_hand_detection_confidence=.35,min_tracking_confidence=.4)
D=V.HandLandmarker.create_from_options(o); c=cv2.VideoCapture(f); fps=c.get(5); i=0; R=[]
while True:
    ok,im=c.read()
    if not ok: break
    r=D.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(im,cv2.COLOR_BGR2RGB)),int(i*1000/fps))
    for h,w,s in zip(r.hand_landmarks,r.hand_world_landmarks,r.handedness): R.append((i,1 if s[0].category_name=='Right' else 0,s[0].score,[[p.x*im.shape[1],p.y*im.shape[0]] for p in h],[[p.x,p.y,p.z] for p in w]))
    i+=1
np.savez(f.replace('.mp4','.npz'),i=[r[0] for r in R],s=[r[1] for r in R],q=[r[2] for r in R],px=np.array([r[3] for r in R]),w=np.array([r[4] for r in R]),fps=fps,n=i); print(f,'quadros',i,'deteccoes',len(R),'por mão',sum(r[1] for r in R),len(R)-sum(r[1] for r in R))
