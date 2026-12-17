import {makeMaterials} from './materials.js';
import {Kit} from './kit.js';
import {graphics} from './graphics.js';
import {structure} from './platform.js';
import {railway} from './rail.js';
import {furnishings} from './station.js';
import {neighbourhood} from './town.js';

export async function createKit(){
  const mat=await makeMaterials();
  const kit=new Kit(mat), g=graphics(mat);
  structure(kit,g);railway(kit,g);furnishings(kit,g);neighbourhood(kit,g);
  return kit;
}
