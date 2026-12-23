import json; _=json.load(open('engine/edl.json')); S=_['S']; TOTAL=_['TOTAL']; CUT=_['CUT']
def R(t):
    for a,b,r in S:
        if a-1e-6<=t<b+1e-6: return r+t-a
    raise ValueError(t)
def Rs(t): # tolerante: ponto fora da montagem cai na emenda mais próxima
    try: return R(t)
    except ValueError: return min(((abs(t-x),r+(x-a)) for a,b,r in S for x in (a,b)),key=lambda q:q[0])[1]
