"""Train or check the local MLP. Run from the repository root."""
from pathlib import Path
import json, sys
import numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
from sklearn.neural_network import MLPClassifier
from threadpoolctl import threadpool_limits

def prepare(image):
    ys,xs=np.where(image>0.08)
    size=max(np.ptp(xs),np.ptp(ys))+1
    def coords(a):
        return (a.min()+a.max())/2+(np.arange(8)-3.5)*size/8
    x,y=np.meshgrid(coords(xs),coords(ys))
    i,j=np.floor(x).astype(int),np.floor(y).astype(int)
    dx,dy=x-i,y-j
    p=np.pad(image,5)
    return sum(p[j+5+b,i+5+a]*wx*wy for a,wx in enumerate([1-dx,dx]) for b,wy in enumerate([1-dy,dy])).ravel()

data=load_digits()
X,T,y,t=train_test_split(data.images/16,data.target,test_size=.2,random_state=42,stratify=data.target)
path=Path("public/arena/digits.json")
if "--evaluate" not in sys.argv:
    path.parent.mkdir(exist_ok=True)
    x=np.array(list(map(prepare,X)))
    rng=np.random.default_rng(42)
    with threadpool_limits(limits=1):
        model=MLPClassifier((48,),max_iter=230,random_state=42,alpha=.03)
        model.fit(np.vstack([x,np.clip(x+rng.normal(0,.12,x.shape),0,1),np.clip(x*1.6,0,1)]),np.tile(y,3))
    path.write_text(json.dumps([m.round(6).tolist() for m in [*model.coefs_,*model.intercepts_]],separators=(',',':')))
    Path("tests/digits.json").write_text(json.dumps([[int(n),row.flatten().tolist()] for row,n in zip(T[:40],t[:40])]))
a,b,c,d=map(np.asarray,json.loads(path.read_text()))
pred=np.argmax(np.maximum(0,np.array(list(map(prepare,T)))@a+c)@b+d,axis=1)
print("Correct",sum(pred==t),"of",len(t),"accuracy",np.mean(pred==t))
