import {practices} from './site';
import {services} from './services';
import {locations} from './locations';
export const serviceMenus=practices.map((practice,i)=>({
 label:['Immigration','Family','Civil Litigation','Wills & Probate'][i],
 title:practice.title,
 slug:practice.slug,
 items:services.filter(service=>service.area===practice.title).map(({title,slug})=>({title,slug})),
}));
export const areaMenu={
 label:'Areas We Serve',
 title:'Areas we serve',
 slug:'areas-we-serve',
 overviewLabel:'View all service areas',
 description:'Our registered office is in Slough, Berkshire. Other locations are service areas, not additional physical offices.',
 items:[
  ...locations.filter(location=>location.area==='all').map(({place,slug})=>({title:place,slug})),
  ...locations.filter(location=>location.slug.startsWith('sponsorship-licence-')&&['Birmingham','Manchester'].includes(location.place)).map(({place,slug})=>({title:`${place} — sponsor licence advice`,slug})),
 ],
};
