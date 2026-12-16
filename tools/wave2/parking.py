"""Parked flight-deck vehicles. Blender metres, +Y forward."""
def positions(key):
    if key=='kiev':
        return [(10,y) for y in (-88,-62,-49)]
    return [(x,y+dy) for y in (-86,-66,-58,38) for x,dy in ((19,0),(22,1))]
