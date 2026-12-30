import sys,json
from collections import Counter
from driver import Game
mp=sys.argv[1];steps=int(sys.argv[2]);V=dict(a.split('=') for a in sys.argv[3:])
g=Game(map=mp,tile=(5,5),seed=7,variables=V)
from tuxemon.encounter import Encounter
rolls=[];once=Encounter.get_single_encounter
def rec(self,c,p):
    rolls.append((self.zone.slug,p,bool(once(self,c,p)))); return None
Encounter.get_single_encounter=rec
w,h=g.client.map_manager.map_size if hasattr(g.client.map_manager,'map_size') else (20,20)
opp=dict(u='d',d='u',l='r',r='l');dl=dict(u=(0,-1),d=(0,1),l=(-1,0),r=(1,0))
def tryfrom(t):
    for d in g.exits(t):
        n=(t[0]+dl[d][0],t[1]+dl[d][1])
        if opp[d] in g.exits(n): return d
done=False
for y in range(2,h-1):
  for x in range(2,w-1):
    try:
      d=tryfrom((x,y))
      if not d: continue
      g.teleport(mp,(x,y)); rolls.clear()
      per=[]
      for i in range(steps):
        n=len(rolls); a=g.tile; ok=g.walk_one(d if i%2==0 else opp[d]); assert g.tile!=a
        per.append(len(rolls)-n)
      done=True;break
    except Exception as e: last=repr(e)[:150]; 
  if done:break
if not done: print('failed',last);sys.exit(1)
hits=sum(r[2] for r in rolls)
print(json.dumps(dict(map=mp,tile=(x,y),steps=steps,rolls=len(rolls),per_step=Counter(per).most_common(4),hits=hits,share=hits/steps,args=str(Counter((a,b) for a,b,_ in rolls)))),'errors',g.errors[:2])
