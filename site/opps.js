 
(function(){
'use strict';
const BD=window.BD; const {$,esc,fmt}=BD; const E=()=>BD.eng;
const draft=t=>`<span class="draft">${t}</span>`;
const GS={yes:['possible here','#4F4F4C'],chg:['possible with a change','#6F6E69'],no:['not here','#B5544B'],nk:['not yet known','#6E6E6B']};
const gp=k=>`<span class="cls" style="border-color:${GS[k][1]};color:${GS[k][1]}">${GS[k][0]}</span>`;
const GATES=['physics','land','rules','demand','time','money'];
 
const VSEVEN=['I-1C','I-2','I-3','FC-2','M-1','IC-2','C-2'];
const USE={
 van:{farm:z=>VSEVEN.includes(z)?['chg','Urban Farm – Class B (may be in a greenhouse) is a conditional use in '+z]:['nk','not read for zone '+z],
      community:z=>['I-2','I-3','FC-2','M-1','C-2'].includes(z)?['chg','Community Centre is a conditional use in '+z]:['I-1C','IC-2'].includes(z)?['no','Community Centre is not listed in '+z]:['nk','not read for zone '+z],
      parking:z=>VSEVEN.includes(z)?['chg','Parking Uses (which may include selling electricity to charge vehicles) are conditional in '+z]:['nk','not read for zone '+z],
      food:z=>z==='I-2'?['no','in I-2, uses must not involve keeping live animals (s. 2.2.1(b), 2.2.2(b); register van_zdb_i2), so fish farming is ruled out there']  :['I-1C','FC-2','M-1','IC-2'].includes(z)?['nk','Food or Beverage Products Manufacturing – Class B is outright in '+z+', but whether live animals may be kept there was not read (I-2 bans it)']:['nk','no aquaculture term; food manufacturing not read for '+z]},
 edm:{farm:z=>['MU','IM','BE','CB'].includes(z)?['yes','Urban Agriculture (incl. hydroponic and aquaponic systems, vertical farms) is permitted in '+z+' within or on a building; not outdoors on the open lot (variance only, s. 7.140)']:['no','Urban Agriculture is not a listed use in '+z+' (Zoning Bylaw 20001)'],    
      community:z=>['MU','BE'].includes(z)?['yes','Community Service (incl. shelters) is permitted in '+z+(z==='BE'?', at most 500 m² except shelters':'')]:z==='IM'?['no','Community Service is not listed in IM']:['nk','not read for zone '+z],
      parking:z=>['nk','no EV-charging use term in Bylaw 20001; Vehicle Support Service does not mention charging'],
      food:z=>['MU','IM','BE','CB'].includes(z)?['yes','aquaponic systems fall under Urban Agriculture, permitted in '+z]:['nk','not read for zone '+z]}};
 
function withRungs(u,L,city,rung){ const c=city==='van'?'van':'edm', rows=(Array.isArray(L&&L.rules)?L.rules:[]).filter(x=>x.rung!==rung), rk=['no','nk','chg','yes'];
  const st=rows.map(x=>({not_allowed:'no',no_rule:'nk',unknown:'nk',approval:'chg',allowed:'yes',na:'nk'}[x[c][0]]||'nk')); const w=[u[0],...st].sort((a,b)=>rk.indexOf(a)-rk.indexOf(b))[0];
  return [w,[u[1],...rows.map(x=>`${x.rung}: ${x[c][1]||''}`)].join('; ')]; }
function ladderWorst(L,city){ const rk=['not_allowed','no_rule','unknown','approval','allowed','na']; const rows=Array.isArray(L&&L.rules)?L.rules:[]; const c=city==='van'?'van':'edm'; const v=rows.map(x=>x[c][0]).sort((a,b)=>rk.indexOf(a)-rk.indexOf(b))[0];
  return v==='allowed'?'yes':v==='approval'?'chg':v==='not_allowed'?'no':'nk'; } 
function ctx(){ const e=E(), f=e.siteFacts(), R=e.R, A=BD.S.answers, M=f.M, mw=A.mw||(M&&M.mwSized)||1;   const d=BD.recv[f.city]||{pts:[],nets:[]};
  const near=d.pts.map(p=>Object.assign({},p,{dist:BD.recvDist(f,p)})); const nets=e.netsAt(f,d);
  const r=e.calc({mw,recover:true,to:'near'},f,near,nets); const zone=f.zone, city=f.city; const lot=f.lot||0, foot=(M&&M.footArea)||0;
  return {e,f,R,A,mw,M,near,nets,r,zone,city,lot,foot,free:Math.max(0,lot-foot-((M&&M.loading)?BD.area(M.loading):0)-((M&&M.plant&&M.plant.yard)?BD.area(M.plant.yard):0))}; }
 
 
const FAM=[['Heat',['District heat to a network','Hospital or campus anchor','New district with the data centre as heat plant','Greenhouse','Aquaculture (fish)','Seasonal heat store','Snowmelt on sidewalks and streets','Sewage heat as comparator source']],
           ['Electricity',['EV charging hub']],['Water',['Rainwater and reclaimed water','Stormwater held for the neighbourhood','Emergency water for neighbours']],['Land and time',['Meanwhile uses on land held for growth']],
           ['People',['Warming centre, refuge, clean-air room']]];
const ORDER=FAM.flatMap(([fam,l])=>l.map(n=>({fam,n})));

function heatMoney(c,kinds,liquid,tail){ tail=tail||''; if(!liquid) return ['nk','air-cooled heat: how much is captured is not yet known, so it is not costed'+tail];
  const g=BD.heatGroup&&BD.heatGroup(c.f,kinds,c.mw); if(!g) return ['nk','no receiver of this kind with a known heat demand within 3 km'+tail];
  const m=Math.round(g.mid.lcoh), lo=Math.round(g.lo.lcoh), v=Math.round(g.v), who=`${g.G.length} building${g.G.length>1?'s':''} on one pipe, ${fmt(Math.round(g.len/10)*10)} m`;
  return m<=v?['yes',`about $${m} per MWh of heat against $${v} it is worth (${who}; middle case, over the parts' life)`+tail]
    :lo<=v?['chg',`$${lo}–${Math.round(g.hi.lcoh)} per MWh against $${v}: depends on the pipe and heat-pump costs (${who})`+tail]
    :['chg',`about $${m} per MWh against $${v} it is worth (${who}): a heat price of about $${lo} or more even in the best case`+tail]; }
function gates(n,c){ const L=(BD._O&&BD._O.opportunities||{})[n]||{}; const G={}; const {f,R,mw,near,nets,r,zone,city,free,lot}=c;
  const liquid=(c.A.inside||'air')!=='air';
  const heatPhys=liquid?['yes',`liquid cooling captures ${Math.round(R.capture[0]*100)}–${Math.round(R.capture[1]*100)}% of heat; a heat pump lifts it`]:['chg','air cooling with chillers: heat sits in the chilled-water loop (10–15 °C) or the chiller condenser (40–50 °C); reusable if heat pumps replace or join the chillers (Oró et al. 2019; Požgaj et al. 2025). How much a whole air-cooled hall gives is not yet known; the figures below assume liquid cooling'];
  G.rules=[ladderWorst(L,city),Array.isArray(L.rules)&&L.rules.length?L.rules.map(x=>`${x.rung}: ${(city==='van'?x.van:x.edm)[1]||''}`).join('; '):'not yet read'];
  const nearT=t=>near.filter(p=>p.t===t&&p.dist<=3000); 
  switch(n){
   case 'District heat to a network': { const nn=nets.find(x=>x.inside)||nets[0]; G.physics=heatPhys; G.land=nn?(nn.inside?['yes',`inside ${nn.n}`]:['chg',`${fmt(nn.edge)} m from ${nn.n}: a pipe to it`]):['no','no district-energy network within 3 km in the tool'];
     const neu=nn&&nn.src==='van9552', blat=nn&&nn.src==='blatchford2023';
     G.demand=nn?(neu&&nn.inside?['yes',`${nn.n} credits heat sent back from a connected building at $32.59/MWh, netted on that building's own heat bill (By-law 9552 s. 8.3, Sch. C Part 4)`]:neu?['chg',`outside ${nn.n}'s area: an owner nearby may apply to connect; the City Engineer must find the system able to serve it and the connection necessary or desirable, and the owner pays toward the extension (By-law 9552 s. 2.2). Once connected, heat sent back is credited on its own heat bill`]:['nk',`${nn.n}: whether it takes heat from others is not published`]):['no','no network to take it']; G.time=['nk','network expansion timing not published'];
     G.money=neu&&nn.inside?['yes','credit $32.59/MWh, netted on the building\'s own heat bill, against heat-pump electricity of $15–23 per MWh of heat (BC Hydro 6.79 ¢ ÷ COP 3.0–4.5)']:neu?['chg','the $32.59/MWh credit applies only once connected under s. 2.2, and only against the building\'s own heat bill; the owner also pays toward the extension']:blat?['nk','Blatchford charges customers $0.0358/kWh (2025–26, frozen by Council; operator claim); what it pays for heat in is not published']:['nk',nn?`what ${nn.n.replace(/ \(.*/,'')} pays for heat is not published`:'—']; break; }
   case 'Hospital or campus anchor': { const h=nearT('hospital'), cm=nearT('campus'), nh=h.length, nc=cm.length, lst=[nh?`${nh} hospital site${nh>1?'s':''}`:'',nc?`${nc} university or college campus${nc>1?'es':''}`:''].filter(Boolean).join(' and '); G.physics=heatPhys; G.land=nh+nc?['chg',`${lst} within 3 km (nearest: ${[...h,...cm].sort((a,b)=>a.dist-b.dist)[0].n}): a pipe along the streets`]:['no','no hospital or public university or college campus within 3 km']; G.demand=nh+nc?['nk','an anchor\'s demand and supply temperature are not published']:['no','—']; G.time=['nk','not known']; G.money=nh+nc?heatMoney(c,['hospital','campus'],liquid):['nk','—']; break; }
   case 'New district with the data centre as heat plant': { const hs=near.filter(p=>p.t==='housing'&&p.dist<=3000), u=hs.reduce((t,p)=>t+(p.u||0),0), dem=u*R.homeHeat[city];   G.physics=heatPhys; G.land=['chg','a new network in the streets (see Heat cards for cost per metre)'];
     G.demand=u?[dem>=r.avail[0]*0.2?'yes':'chg',`${fmt(u)} non-market homes within 3 km would take about ${fmt(dem/1000)} GWh a year, against ${E().rng(r.avail[0]/1000,r.avail[1]/1000,'GWh')} offered${liquid?'':' if liquid-cooled'} (private housing not counted; "possible" from 20% of the heat offered: our threshold)`] :['nk',city==='edm'?'Edmonton housing is not in the receiver records':'no recorded housing within 3 km'];
     G.time=['nk','who builds the network and when is not known']; G.money=u?heatMoney(c,['housing'],liquid,'; who pays (the capital split) is not known'):['nk','who pays (the capital split) is not known']; break; }
    
   case 'Greenhouse': { const u=USE[city].farm(zone); const q=[1.63,2.1]; const m2=[r.avail[0]*3.6/q[1],r.avail[1]*3.6/q[0]]; G.physics=liquid?['yes','root-zone heating at about 38 °C takes low-grade heat; pipe-loop heating at about 82 °C (180 °F, a teaching example) needs a heat pump']:['chg','air-cooled heat (25–47 °C) can warm a greenhouse, as modelled for Luleå (Ljungqvist et al. 2023, an upper limit); how much is captured is not yet known']; G.rules=withRungs(u,L,city,'Zoning'); G.land=free>500?['chg',`${fmt(free)} m² of the lot is left after the building, loading and plant; a rooftop greenhouse is the other place`]:['chg','little yard left: a rooftop greenhouse or a neighbour\'s lot'];
     G.demand=['yes',`${liquid?'':'if liquid-cooled: '}the heat offered could warm about ${fmt(m2[0])}–${fmt(m2[1])} m² of greenhouse at 1.63–2.1 GJ/m² a year (Ontario, Manitoba modelled); BC vegetable greenhouses use 1.3–2.0 GJ/m² a year of all energy (industry estimate, 2011). For scale: ${city==='van'?'the City of Vancouver has 3 greenhouse farms (area not published); BC has about 5.9 million m²':'the City of Edmonton has 5 greenhouse farms, about 23,700 m², mostly potted plants; Division No. 11 about 108,000 m²'} (Census of Agriculture 2021)`]; G.time=['chg','greenhouses need most heat in winter nights, as data centres give it all year; and in BC from May to October 90% of greenhouse gas is burned for its CO₂, not its heat — about half the year\'s gas — so server heat replaces only part of it (BC Greenhouse Sector report, 2011)']; G.money=['nk',`Alberta greenhouses in 2023: investment $105–478 per m² by crop, natural gas $4–12 per m² a year (the heat a data centre could displace); about 85% heat with natural gas (Alberta Agriculture and Irrigation, 2023 survey of 53 growers${city==='van'?'; no BC figure':''}). What a grower would pay for server heat is not published`]; break; }
   case 'Aquaculture (fish)': {   const u=USE[city].food(zone); G.physics=liquid?['yes','fish tanks need 2.9–4.6 kWh of heat per kg of fish (make-up water to trout temperatures)']:['chg','fish tanks need 2.9–4.6 kWh of heat per kg of fish; with air cooling, how much heat is captured is not yet known']; G.rules=withRungs(u,L,city,'Zoning'); G.land=['nk','tank space depends on the species and system']; G.demand=['yes',`${liquid?'':'if liquid-cooled: '}the heat offered could support about ${fmt(r.avail[0]/4.6)}–${fmt(r.avail[1]/2.9)} t of fish a year by heat alone (heat is rarely the limit)`]; G.time=['yes','tanks need heat all year, as data centres give it']; G.money=['nk','recirculating systems cost €12–20 per kg of yearly output (FAO 2022), European costs']; break; }
   case 'Seasonal heat store':   G.physics=['yes','boreholes or an aquifer store summer heat for winter']; G.land=free>1000?['chg',`${fmt(free)} m² of yard left for a borefield`]:['chg','little yard left: a borefield under the building or a neighbour\'s land']; G.demand=['nk','needs a winter receiver']; G.time=['yes','moves heat from summer to winter']; G.money=[city==='edm'?'chg':'nk',city==='edm'?'a borehole costs about $54 per metre installed in Edmonton (drilling, loop, grout; CAD 2025, Majdabadi et al. 2026); the number of metres depends on the heat stored, not sized here':'no Vancouver figure; in the same study a borehole costs about $51 a metre in Toronto and $140 in Montreal (CAD 2025, Majdabadi et al. 2026), so local drilling conditions dominate']; G.rules=city==='edm'?['chg','the owner of a vertical closed loop above the base of groundwater protection needs no Water Act authorization, but the driller needs a Class F approval, and boreholes keep 3 m from property lines and 1 m from buildings (Alberta Directive 2018, Table 4; Alberta fact sheet 2025)']:G.rules; break;
   case 'Sewage heat as comparator source': G.physics=['yes','sewage stays warm all year']; G.land=['nk','per-pipe flow near the parcel is not published']; G.demand=['yes','a rival source for the same receivers, not a receiver']; G.time=['yes','—']; G.money=['nk','—']; G.rules=city==='van'?['chg','Metro Vancouver gives access first come, first served, with a letter of support (UT-008)']:['nk','no EPCOR sewer-heat programme found; Blatchford\'s sewer heat was deferred']; break;
    
   case 'EV charging hub': {   const u=USE[city].parking(zone); const st=[1000/19.2,1000/(0.5*7.4)]; G.physics=['yes',`chargers on the lot with their own new grid connection (the data centre has no spare capacity): each 1 MW of it serves about ${fmt(st[0])}–${fmt(st[1])} Level 2 stalls (7.4 kW table example to 19.2 kW maximum, WSU): from every stall charging at once, to half of them at once, the share found for fast-charging sites (Silber et al. 2024; Level 2 sites not studied)`]; G.rules=u[0]==='nk'&&city==='edm'?['nk',u[1]+'; EV charging\'s regulatory status is "unclear" (AUC 2021)']:[u[0]==='chg'?'chg':u[0],u[1]+(city==='van'?'; EV charging is exempt from UCA Part 3 except ss. 25 and 38 (BCUC order under MO M104 ?)':'')];
     const sm=city==='edm'?23.4:22;   const need=st[1]*sm; G.land=free>=need?['yes',`${fmt(free)} m² free on the lot: room for about ${fmt(free/sm)} stalls by area, at about ${sm} m² each with aisle (the 3D packs whole rows on the open lot, so it may show fewer)`]:['chg',`${fmt(free)} m² free on the lot: room for about ${fmt(free/sm)} stalls by area (the 3D packs whole rows, so it may show fewer); more needs an adjacent lot — which crosses the property line (a rule, not a distance)`];
     { const ev=evNear(f); G.demand=['nk','no charging demand data at the parcel'+(ev?`; ${ev.n} charging station${ev.n===1?'':'s'} already within 1 km, with ${ev.l2} Level 2 ports and ${ev.dc} DC fast ports (public stations open on 16 Oct 2026, NRCan station locator${ev.ts?`; ${ev.ts} of them open to Teslas only`:''}; private and fleet stations left out)`:'')]; } G.time=['chg','workplace charging starts peak at 8–10 am (US data); winter evening grid peaks overlap with home charging, not workplace']; G.money=['nk',`Level 2 about $15k a port, DC fast $160k at 125 kW (NRCan-commissioned, 2025 costs)${city==='van'?'; at BC Hydro\'s public 28.28 ¢/kWh a Level 2 port repays itself after about 70,000 kWh sold, and how much a port is used is not published':''}`]; break; }
   case 'Rainwater and reclaimed water': {   const roof=E().roofArea(f), rain=roof*(city==='van'?1159.5:422.5)/1000*0.8; G.physics=['yes',`about ${fmt(rain)} m³ of rain a year on the roof`]; G.land=['yes','a tank below grade']; { const w=wpNear(f,'rw',1e9); G.land=[G.land[0],G.land[1]+(w?`; the City lists ${BD._WP.pts.filter(q=>q[2]==='rw').length} rainwater-harvesting or alternative water systems with active operating permits, the nearest ${fmt(w.d)} m away`:'')]; }
     G.demand=(c.A.outside||'dry')==='dry'?['no',`${BD.dryName()} use no water; rain would go to toilets and irrigation only`]:['yes','cooling-tower make-up']; G.time=['chg',city==='van'?'rain falls mostly October–January; cooling needs peak in summer':'rain falls mostly June–August, when cooling needs peak']; G.money=(()=>{ const r=BD.xecon&&BD.xecon.rain(f,c.A.outside||'dry'); if(!r||!r.used) return ['nk','no cooling use for it with dry coolers']; const mid=(r.lc[0]+r.lc[1])/2; return mid<=r.wr.r[1]?['yes',`about $${mid.toFixed(2)} per m³ against $${r.wr.r[0].toFixed(2)}–${r.wr.r[1].toFixed(2)} for city water`]:['chg',`$${r.lc[0].toFixed(2)}–${r.lc[1].toFixed(2)} per m³ over its life against $${r.wr.r[0].toFixed(2)}–${r.wr.r[1].toFixed(2)} for city water${r.wr.known?'':' (Edmonton rates are placeholders)'}`]; })();
     G.rules=city==='van'?['chg','rainwater may be cooling-tower make-up (VBBL 2025 Table 2.7.1.3, Column B) with an operating permit and an engineer\'s design (s. 2.7.5.3, 2.7.6.1); a new building on a site over 1,000 m² or above 1.0 FSR must also manage rainwater on site by the engineered pathway (VBBL 2025 Book II, Div. B, 2.4.2.5; City rainwater page)']:['chg','an alternative solution from the City (Alberta notice, 2021)']; break; }
   case 'Snowmelt on sidewalks and streets': { const mwh=[r.avail[0]/8760,r.avail[1]/8760], w=city==='edm'?[430,700]:[420,647], m2=[mwh[0]*1e6/w[1],mwh[1]*1e6/w[0]];  
     G.physics=liquid?['yes','35–38 °C water melts snow (Holland, Michigan: 95 degrees, unit not stated (35 °C if °F), power-plant waste heat, City claim; Klamath Falls: 38 °C, Lund); liquid-cooled return water is in that range']:['chg','35–38 °C water melts snow (Holland, Michigan; Klamath Falls); air-cooled heat would need heat pumps on the chilled-water loop first'];
     G.land=['chg','the sidewalk along the frontage, in the City right-of-way'];
     G.demand=[city==='edm'?'yes':'chg',`about ${E().rng(mwh[0],mwh[1],'MW')} of heat (what this size offers) keeps about ${fmt(m2[0])}–${fmt(m2[1])} m² clear at ${w[0]}–${w[1]} W/m² (${city==='edm'?'Edmonton design, very exposed to sheltered; NRC CBD 160, 1974':'Seattle, the nearest city ASHRAE lists, 99% of snowfall hours; ASHRAE 2015 ch. 51'}); ${city==='edm'?'145 days a year with at least 1 cm of snow on the ground, 127 cm of snowfall':'8 days a year with at least 1 cm of snow on the ground, 37 cm of snowfall'} (ECCC normals 1991–2020)`];
     G.time=['yes','heat is there all winter; snow needs it a few hours at a time']; G.money=['nk','no installed cost or value found; owners must clear their sidewalks'+(city==='edm'?' ($100 fine plus removal); an encroachment agreement costs $300–500 to apply, then about the lot\'s assessed value per m² for each m² of sidewalk used, if pipes count as an encroachment (2026 fee schedule, not confirmed)':'')]; break; }
   case 'Stormwater held for the neighbourhood': { const ha=lot/1e4, fsr=(f.envU&&f.envU.fsr)?f.envU.fsr[1]:2; let need;
     if(city==='van') need=lot<=1000&&fsr<=1?['yes','a small site: a 3,400–7,200 L tank with an orifice (VBBL 2025 Table 2.4.2.5.-B)']:['yes',`about ${fmt(lot*0.015)} m³ for the first 15 mm over the lot, released at ${(5*ha).toFixed(1)} L/s, then ${(25*ha).toFixed(1)} L/s (VBBL 2025 2.4.2.5; the lot used as hard surface, an upper bound; the full 10-year volume not computed)`];
     else need=ha>0.16?['yes',`about ${fmt(375*ha)} m³ for the 100-year storm (${fmt(507*ha)} for the 200-year), released at ${(35*ha).toFixed(1)} L/s (EPCOR, C = 0.90${ha>3?'; EPCOR\'s rates cover 0.16–3.0 ha, so a larger lot needs its own evaluation':''})`]:['chg','lots under 0.16 ha need no control in Edmonton'];
     G.physics=need; G.land=['yes','a tank below grade or under the yard']; G.demand=['chg',city==='van'?'the City manages rainwater to relieve sewer capacity (City claim); holding a neighbour\'s or the street\'s water is not addressed':'EPCOR sets the release rate; holding more is not addressed'];
     G.time=['yes','storms, all year']; G.money=['nk','each extra 100 m³ held costs about $67k–296k as a tank (register: rainwater); what it is worth to the city is not published']; break; }
   case 'Emergency water for neighbours': G.physics=['yes','a tank holds water whatever happens to the mains']; G.land=['yes','a tank below grade with a fire-department connection at the street'];
     G.demand=city==='van'?['chg','sprinklers rely on the mains; the City\'s saltwater fire system covers downtown, part of Kitsilano and to VGH; a separate seismic water-main network takes about 80 years to finish (City memo 2018); whether this site is inside it is not mapped']:['nk','Edmonton: the building code asks for firefighting water at every building, and for buildings over 3 storeys or 600 m² sets a municipal supply of at least 3,800 L/min at 140 kPa, or an on-site volume by formula (NBC Alberta Edition 3.2.5.7.(1)); whether city supply is limited here was not researched'];
     G.time=['yes','after an earthquake or a main break']; G.money=['nk','the volume is not sized: not yet verified (the fire-code standard has not been read yet)']; break;
   case 'Meanwhile uses on land held for growth': G.physics=['yes','—']; G.land=free>200?['yes',`${fmt(free)} m² of the lot is not built on in this setup (more than 200 m²: our threshold)`]:['no','the setup leaves 200 m² or less of open land (our threshold)'];   G.demand=['nk','who would use it']; G.time=['nk','how long the land is held']; G.money=['nk','—']; break;
   case 'Warming centre, refuge, clean-air room': { const u=USE[city].community(zone); G.physics=['yes','heat from the data centre; clean air needs the room\'s own MERV 13+ system that can switch to recirculation (Health Canada 2020); group lodging needs 5 toilets per 75–100 people, 1 shower per 50 and about 126 L of water a person a day (BC ESS guide 2012)']; G.rules=withRungs(u,L,city,'Zoning'); G.land=f.envAssumed?['nk','this zone\'s rules are not yet read, so whether its ground floor is kept for other uses is not known']:(f.envU&&f.envU.ground)?['yes','this zone keeps the ground floor free of data storage: room for a public room']:['chg','a room taken from the building or a neighbour\'s building'];
     G.demand=city==='edm'?['yes','Edmonton has 6.1–6.5 days a year when the temperature stays at or below −20 °C all day (daily maximum; ECCC Normals 1991–2020)']:['chg','Vancouver: no days at −20 °C; about 5.7 days a year at humidex 30+, and wildfire smoke days (clean air); in the 2021 heat 98% of the 619 who died were indoors and 56% lived alone (BC Coroners Service 2022), so a room people must travel to may miss those most at risk']; G.time=['yes','needed in cold snaps, heat waves and smoke events']; G.money=['nk','who runs it is not known'];
     { const PR=BD._PR; if(PR&&city==='van'){ const m=BD.S.meta.van, k=Math.cos(m.lat0*Math.PI/180)*111320; const near=(L)=>L.map(r=>({n:r[0],a:r[1],d:Math.hypot((r[3]-m.lon0)*k-f.c[0],(r[2]-m.lat0)*110540-f.c[1])})).sort((x,y)=>x.d-y.d)[0];
       const l=near(PR.lib), cc=near(PR.cc); G.demand=[G.demand[0],G.demand[1]+`. Nearest public rooms of the kinds the City uses as cooling centres: ${cc.n} community centre (${cc.a}), ${fmt(cc.d)} m; ${l.n} library (${l.a}), ${fmt(l.d)} m — whether each is open as a cooling centre in a given summer is not in these files (City open data)`]; } }
     break; }
  }
  for(const g of GATES) if(!G[g]) G[g]=['nk','not yet known'];
  return {L,G}; }
function summary(G){ const ks=GATES.map(g=>G[g][0]); return ks.includes('no')?'no':ks.includes('nk')?'nk':ks.includes('chg')?'chg':'yes'; }
 
async function loadEV(){ BD._EVc=BD._EVc||{}; const c=BD.S.city; if(BD._EVc[c]===undefined){ try{ const r=await fetch('ev_'+c+'.json'); BD._EVc[c]=r.ok?await r.json():null; }catch(e){ BD._EVc[c]=null; } } return BD._EVc[c]; }
function evNear(f){ const E2=(BD._EVc||{})[f.city]; if(!E2) return null; const m=BD.S.meta[f.city], k=Math.cos(m.lat0*Math.PI/180)*111320; let n=0,l2=0,dc=0,ts=0;
  for(const [la,lo,a,b,t] of E2.pts){ const x=(lo-m.lon0)*k, y=(la-m.lat0)*110540; if(Math.hypot(x-f.c[0],y-f.c[1])<=1000){ n++; l2+=a; dc+=b; if(t) ts++; } } return {n,l2,dc,ts}; }
async function loadWP(){ if(BD._WP!==undefined) return; try{ const r=await fetch('water_permits_van.json'); BD._WP=r.ok?await r.json():null; }catch(e){ BD._WP=null; } }
function wpNear(f,t,R){ const W=BD._WP; if(!W||f.city!=='van') return null; const m=BD.S.meta.van, k=Math.cos(m.lat0*Math.PI/180)*111320; let n=0,d=1e9; for(const [la,lo,ty] of W.pts){ if(ty!==t) continue; const q=Math.hypot((lo-m.lon0)*k-f.c[0],(la-m.lat0)*110540-f.c[1]); if(q<=R) n++; d=Math.min(d,q); } return {n,d}; }
BD.evNear=evNear; BD.wpNear=wpNear; BD.loadEV=loadEV; BD.loadWP=loadWP;
async function oppIndex(){ await oppPrep(); BD._O=await BD.opps(); await loadEV(); await loadWP(); if(BD._PR===undefined){ try{ const r=await fetch('public_rooms_van.json'); BD._PR=r.ok?await r.json():null; }catch(e){ BD._PR=null; } } const c=ctx(), e=c.e; BD.S.view2='tab';
  let h=e.tabBar('opps2')+`<h2>What else it could do here</h2><p class="draft">Every opportunity, <span class="k">tested gate by gate</span> at this site. Nothing is ranked.</p>
  <div class="legend2">${Object.keys(GS).map(k=>gp(k)).join(' ')}</div>`; const B=bestSetups(); h+=bestHTML(B);
  for(const [fam,list] of FAM){ h+=`<h3>${esc(fam)}</h3>`; for(const n of list){ const {L,G}=gates(n,c); const s=summary(G);
      h+=`<div class="addrow"><div>${esc(n)} ${L.readiness?BD.rdPill(L.readiness):''}<div class="src">${GATES.map(g=>`<span title="${esc(g+': '+G[g][1])}" style="color:${GS[G[g][0]][1]}">${g}</span>`).join(' · ')}</div></div><div><button class="btn" data-op="${esc(n)}">Explore ›</button></div></div>`; } }
  h+=`<div class="draftnote">Each gate's reason is on hover and in the card.</div>`;
  $('#side').innerHTML=h; e.wireTabs(); document.querySelectorAll('#side [data-op]').forEach(b=>b.onclick=()=>oppCard(b.dataset.op)); wireBest(B,()=>oppIndex()); BD.draw(); e.show3d('model',{site:c.f}); }
 
const LEV=[['inside',['air','plate','immersion']],['outside',['dry','towers','hybrid']],['plantAt',['roof','yard','split']],['gens',['yard','roof','none']],['size',['typ','mid','large']]];
function setupKey(A){ return LEV.map(([k])=>k==='gens'?(A.gens==='none'?'none':(A.genAt||'yard')):k==='size'?(A.mwPick||''):(A[k]||'')).join('|'); }
function bestSetups(){ const A=BD.S.answers, keep=JSON.parse(JSON.stringify(A)), D=BD.deck&&BD.deck.DECK; if(!D) return null; const byId=id=>D.find(d=>d.id===id);
  const cur=ORDER.length?oppScreen():[]; const curRow={counts:cnt(cur),list:cur,mw:ctx().mw};
  const out=new Map(); const combos=LEV.reduce((acc,[k,vs])=>acc.flatMap(c=>vs.map(v=>Object.assign({},c,{[k]:v}))),[{}]);
  try{ for(const c of combos){ Object.keys(A).forEach(k=>delete A[k]); Object.assign(A,JSON.parse(JSON.stringify(keep)));
      for(const id of ['inside','outside','plantAt','gens']){ const d=byId(id); if(d&&(!d.when||d.when(A))) d.set(A,c[id]); }
      A.mw=null; BD.modelReset&&BD.modelReset(); const f=E().siteFacts(); const hi=f.mw?f.mw[1]:0; if(!(hi>0.05)) continue;
      const fm=BD.fitMax?BD.fitMax():null; if(fm==null) continue; const top=fm;  
      const typ=Math.min(2.5,top); A.mw=+(c.size==='large'?top:c.size==='mid'?(typ+top)/2:typ).toFixed(1); A.mwPick=c.size; BD.modelReset&&BD.modelReset();
       
      if(BD.setupProblems&&BD.setupProblems(true).length){ const v=BD.fitNear?BD.fitNear(A.mw):null; if(v==null) continue; A.mw=v; BD.modelReset&&BD.modelReset(); }
      const L=oppScreen(), k=L.map(o=>o.s).join(''); const n=cnt(L);
      const ch=['inside','outside','plantAt','gens'].filter(id=>{ const d=byId(id); return d&&d.k(keep)!==d.k(A); }).length+(A.mw!==keep.mw?1:0);
      const gk=k+'|'+L.map(o=>GATES.map(g=>o.G[g][0]).join('')).join(''); const prev=out.get(gk); if(!prev||ch<prev.ch) out.set(gk,{k:gk,counts:n,list:L,ch,ans:JSON.parse(JSON.stringify(A)),mw:A.mw}); } }
  finally{ Object.keys(A).forEach(k=>delete A[k]); Object.assign(A,keep); BD.modelReset&&BD.modelReset(); E().siteFacts(); }
  const rank=[...out.values()].sort((a,b)=>b.counts.yes-a.counts.yes||b.counts.g.yes-a.counts.g.yes||b.counts.g.chg-a.counts.g.chg||a.counts.g.no-b.counts.g.no||a.ch-b.ch); 
  return {cur:curRow,top:rank.slice(0,3),tried:combos.length}; }
function cnt(L){ const n={yes:0,chg:0,nk:0,no:0,g:{yes:0,chg:0,nk:0,no:0},gn:0}; L.forEach(o=>{ n[o.s]++; GATES.forEach(k=>{ n.g[o.G[k][0]]++; n.gn++; }); }); return n; }
function setupWords(A){ const D=BD.deck.DECK, t=(id,v)=>{ const d=D.find(x=>x.id===id); const o=d&&d.opts(BD.model()).find(x=>x.v===v); return o?o.t:v; };
  return [['Servers cooled by',t('inside',A.inside||'air')],['Heat leaves by',t('outside',A.outside||'dry')],['Plant',t('plantAt',A.plantAt||'roof')],['Backup power',A.gens==='none'?'No generators':t('gens',A.genAt||'yard')],['Size',`${(+A.mw).toFixed(1)} MW`]]; }
const cntTxt=n=>`<span class="k">${n.g.yes} of ${n.gn} gates pass</span>; ${n.g.chg} pass with a change, ${n.g.nk} not yet known, ${n.g.no} fail. Whole opportunities: ${n.yes} possible, ${n.chg} with a change, ${n.nk} not yet known, ${n.no} not here.`;
function bestHTML(B){ if(!B||!B.top.length) return '';
  const diff=(L,ref)=>{ const g=[],l=[]; const rk={no:0,nk:1,chg:2,yes:3}; L.forEach((o,i)=>{ const r=ref[i]; if(!r) return; GATES.forEach(k=>{ const a=rk[o.G[k][0]], b=rk[r.G[k][0]]; if(a>b) g.push(`${o.n} (${k})`); else if(a<b) l.push(`${o.n} (${k})`); }); }); return {g,l}; };
  return `<h3>Set-ups that open the most here</h3><p class="sub">The tool tried ${B.tried} set-ups on this lot (cooling, how heat leaves, where the plant goes, backup power, size) and counted what each one opens: whole opportunities first, then the gates inside them. <span class="k">Counts treat every opportunity and gate the same</span>: heat for a hundred homes counts the same as a material bank. Your set-up: ${cntTxt(B.cur.counts)}.</p>
   ${B.top.map((x,i)=>{ const d=diff(x.list,B.cur.list); return `<div class="opt bestset"><div class="kind">${['Most','Second most','Third most'][i]}</div><p>${cntTxt(x.counts)}</p>
     <dl>${setupWords(x.ans).map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>
     ${d.g.length?`<p class="sub">Gates it improves, compared with yours: ${d.g.map(esc).join('; ')}</p>`:''}${d.l.length?`<p class="sub">Gates it worsens, compared with yours: ${d.l.map(esc).join('; ')}</p>`:''}${!d.g.length&&!d.l.length?'<p class="sub">Opens the same as yours.</p>':''}
     ${(()=>{ const D=BD.deck.DECK, A0=BD.S.answers, dn=[]; for(const id of ['inside','outside','plantAt','gens']){ const d=D.find(q=>q.id===id); if(!d||d.k(A0)===d.k(x.ans)) continue; const o=d.opts(BD.model()).find(q=>q.v===d.k(x.ans)); if(o&&o.down) dn.push(`${o.t}: ${o.down.join('; ')}`); } return dn.length?`<p class="sub">What it gives up (not counted): ${dn.map(esc).join('. ')}.</p>`:''; })()}
     <button class="btn" data-best="${i}">Use this set-up</button></div>`; }).join('')}`; }
function wireBest(B,after){ document.querySelectorAll('#side [data-best]').forEach(b=>b.onclick=()=>{ const x=B.top[+b.dataset.best]; const A=BD.S.answers; Object.keys(A).forEach(k=>delete A[k]); Object.assign(A,JSON.parse(JSON.stringify(x.ans))); A.residentEdit=true; BD.modelReset&&BD.modelReset(); after(); }); }
function oppBest(){ const c=ctx(), e=c.e; BD.S.view2='tab'; const B=bestSetups();
  $('#side').innerHTML=e.tabBar('opp')+`<h2>Set-ups that open the most</h2>${bestHTML(B)||'<p class="sub">Nothing fits on this lot with any set-up the tool knows.</p>'}`;
  e.wireTabs(); BD.draw(); wireBest(B,()=>oppBest()); e.show3d('model',{site:c.f}); }
BD.oppBest=oppBest; BD.bestSetups=bestSetups;
function ladderHTML(L){ return Array.isArray(L.rules)&&L.rules.length?`<table class="cl">${L.rules.map(x=>`<tr><td>${esc(x.rung)}</td><td>Vancouver ${BD.rsPill(x.van[0])}<small>${esc(x.van[1]||'')}</small>Edmonton ${BD.rsPill(x.edm[0])}<small>${esc(x.edm[1]||'')}</small></td></tr>`).join('')}</table>`:'<p class="sub">not yet read</p>'; }
function oppBody(n,c){ const {L,G}=gates(n,c);
  return `${BD.specBtn?`<p class="spbar">${BD.specBtn(n)} <span class="src">puts it in Could become and the report</span></p>`:''}<h3>At this site, gate by gate</h3><table class="cl">${GATES.map(g=>`<tr><td>${g}</td><td>${gp(G[g][0])}<small>${esc(G[g][1])}</small></td></tr>`).join('')}</table>
  ${Array.isArray(L.rules)&&L.rules.length&&L.rules.every(x=>x.van[0]==='na'&&x.edm[0]==='na')?'':`<h3>Rules, rung by rung</h3>${ladderHTML(L)}` }
  <h3>Not yet known</h3><p class="sub">${esc((L.unknowns||[]).join('; ')||'—')}</p><h3>How proven</h3><p class="sub">${esc(L.basis||'')}</p>${L.visual?`<p class="sub">Drawn as: ${esc(L.visual)}</p>`:''}
  <h3>Sources</h3>${BD.srcList((L.sources||[]).concat(...(Array.isArray(L.rules)?L.rules.map(x=>x.sources||[]):[]),['vanUses2026','edmUses2026']))}`; }
function opp3d(n,c){ const M=c.M, d={site:c.f,boxes:[]};
   
  { const g=gates(n,c).G; if(g.rules&&g.rules[0]==='no'){ d.note=`Not drawn: the rules do not allow it here (${g.rules[1]}).`; E().show3d('opp',d); return; } }
  if(M&&M.F&&M.ring){ const F=M.F;

    if(n==='EV charging hub'&&BD.plant){ const k={name:'stalls',L:5.5,W:2.5,H:0.1,wall:[0.5,0.5],gap:[0,6.6]}; const lotR=M.inset?(BD.buildArea?BD.buildArea(M):BD.geo.clip(M.ring,M.inset)):M.ring; const forbid=[].concat(M.foot?[M.foot]:[],M.loading?[M.loading]:[],(M.plant&&M.plant.boxes||[]).filter(b=>b.kind==='yard').map(b=>b.clear)); const [a,b,c2,d2]=BD.plant.localBounds(F,lotR); BD.plant.pack(F,lotR,forbid,a,b,c2,d2,k,120,false).forEach(p=>d.boxes.push({ring:BD.geo.rectW(F,p.u-p.L/2,p.u+p.L/2,p.v-p.W/2,p.v+p.W/2),h:0.1,base:0,label:''})); if(d.boxes.length) d.boxes[0].label=`${d.boxes.length} stalls on the open lot`; else d.note='No open ground is left for stalls in this setup. A smaller footprint (setup card 2) or an adjacent lot would make room.'; }
    if(n==='Greenhouse'&&M.foot&&!M.existing){ d.boxes.push({ring:BD.geo.offset(M.serverFoot||M.foot,-3),h:4,base:0.4,label:'rooftop greenhouse (where the plant leaves room; shown at grade)'}); }
    if(n==='Warming centre, refuge, clean-air room'&&M.foot){ d.boxes.push({ring:BD.geo.offset(M.foot,-0.5),h:5.5,base:0.2,label:'ground-floor public room'}); }
    if(n==='Meanwhile uses on land held for growth'){ const lotR=M.inset?(BD.buildArea?BD.buildArea(M):BD.geo.clip(M.ring,M.inset)):M.ring; d.boxes.push({ring:lotR,h:0.05,base:0.1,label:`open land: ${fmt(c.free)} m²`}); } }
  E().show3d('opp',d); }
function oppCard(n){ const c=ctx(), {L,G}=gates(n,c), i=ORDER.findIndex(o=>o.n===n), it=ORDER[i];
  const prev=ORDER[(i-1+ORDER.length)%ORDER.length], next=ORDER[(i+1)%ORDER.length];
  const ladder=Array.isArray(L.rules)&&L.rules.length?`<table class="cl">${L.rules.map(x=>`<tr><td>${esc(x.rung)}</td><td>Vancouver ${BD.rsPill(x.van[0])}<small>${esc(x.van[1]||'')}</small>Edmonton ${BD.rsPill(x.edm[0])}<small>${esc(x.edm[1]||'')}</small></td></tr>`).join('')}</table>`:'<p class="sub">No rule ladder yet.</p>';
  BD.drawer.open(`<div class="kind">Opportunity · ${esc(it.fam)} · ${i+1} of ${ORDER.length}</div><h2>${esc(n)}</h2><p>${gp(summary(G))} ${L.readiness?BD.rdPill(L.readiness):''}</p>
  ${oppBody(n,c)}
  <div class="navb"><button class="sec" id="opv">‹ ${esc(prev.n)}</button><button class="sec" id="opn">${esc(next.n)} ›</button></div><div class="draftnote">"Possible here" means every gate the tool can test passes; it is not a recommendation.</div>`,
  el=>{ $('#opv').onclick=()=>oppCard(prev.n); $('#opn').onclick=()=>oppCard(next.n); });
  opp3d(n,c); }
 
 
const HIGH_OK={van:[1,2,4],edm:[5,7]};
async function highPrep(f){ const key=f.city+'|'+f.c.join(','); BD._HI=BD._HI||{}; if(BD._HI[key]) return; const m=BD.S.meta[f.city]; if(!m||!m.tileset) return; const T=m.T, R=1000, P=[];
  for(let i=Math.floor((f.c[0]-R)/T);i<=Math.floor((f.c[0]+R)/T);i++) for(let j=Math.floor((f.c[1]-R)/T);j<=Math.floor((f.c[1]+R)/T);j++){ const k=i+'_'+j; if(m.tileset.has(k)) P.push(BD.loadTile(f.city,k)); }
  const tiles=await Promise.all(P); let n=0, tall=0; const ok=HIGH_OK[f.city];
  for(const t of tiles){ if(!t) continue; for(const b of t.bld){ if(!ok.includes(b.f)||!(b.h>21)) continue; if(Math.hypot(b.c[0]-f.c[0],b.c[1]-f.c[1])>R) continue; n++; if(b.h>39) tall++; } }
  BD._HI[key]={n,tall}; }
function highNear(f){ return (BD._HI||{})[f.city+'|'+f.c.join(',')]||null; }
async function oppPrep(){ BD._O=await BD.opps(); try{ const f=E().siteFacts(); await E().loadRecv(f.city); if(BD.routeTree) await BD.routeTree(f); await highPrep(f); }catch(e){} await loadEV(); await loadWP(); if(BD._PR===undefined){ try{ const r=await fetch('public_rooms_van.json'); BD._PR=r.ok?await r.json():null; }catch(e){ BD._PR=null; } } }
function oppScreen(){ const c=ctx(); return ORDER.map(o=>{ const {G}=gates(o.n,c); return Object.assign({},o,{s:summary(G),G}); }); }
const SUMW={yes:'Possible here: every gate the tool can test passes.',chg:'Possible with a change: no gate fails outright.',nk:'Not ruled out: no gate fails, but some are not yet known.',no:'Not here.'};
function oppStep(n,i,total){ const c=ctx(), e=c.e, {L,G}=gates(n,c), it=ORDER.find(o=>o.n===n), s=summary(G); BD.S.view2='tab';
  $('#side').innerHTML=e.tabBar('opp')+`<div class="kind">${esc(it.fam)} opportunity</div><h2>${esc(n)}</h2>
  <p>${gp(s)} ${L.readiness?BD.rdPill(L.readiness):''}</p><p class="lead">${s==='yes'?'<span class="k">Possible here</span>: every gate the tool can test passes.':s==='chg'?'<span class="k">Possible with a change</span>: no gate fails outright.':'<span class="k">Not ruled out</span>: no gate fails, but some are not yet known.'}</p>
  ${oppBody(n,c)}`;
  e.wireTabs(); BD.draw(); opp3d(n,c); }
 
const FAMW={yes:'every gate the tool can test passes',chg:'no gate fails outright; one needs a change',nk:'no gate fails; some are not yet known'};
const rowWhy=x=>{ if(x.s==='chg'){ const g=GATES.find(k=>x.G[k][0]==='chg'); return g?`${g}: ${x.G[g][1]}`:FAMW.chg; } if(x.s==='nk'){ const u=(x.L.unknowns||[]).slice(0,2); return u.length?'Not yet known: '+u.join('; '):FAMW.nk; } return FAMW.yes; };
function oppFamily(fam,sel,scroll){ const c=ctx(), e=c.e; BD.S.view2='tab'; const list=((FAM.find(f=>f[0]===fam)||[])[1]||[]);
  const items=list.map(n=>{ const g=gates(n,c); return {n,G:g.G,L:g.L,s:summary(g.G)}; }), ok=items.filter(x=>x.s!=='no'), no=items.filter(x=>x.s==='no');
  const cur=ok.find(x=>x.n===sel)||ok[0]; const fl=fam.toLowerCase(), many=items.length>1;
   
  const lead=ok.length===items.length?(many?`<span class="k">None</span> of the ${items.length} ${fl} opportunities is ruled out here.`:`<span class="k">${esc(items[0].n||items[0])}</span> is not ruled out here.`)
   :ok.length?`<span class="k">${ok.length} of ${items.length}</span> ${fl} opportunities are not ruled out here.`
   :many?`<span class="k">None</span> of the ${items.length} ${fl} opportunities is possible here.`:`<span class="k">${esc(items[0].n||items[0])}</span> is not possible here.`;
  $('#side').innerHTML=e.tabBar('opp')+`<h2>${esc(fam)}</h2><p class="lead">${lead}</p>
  ${ok.length?`<div class="famrows" role="listbox" aria-label="${esc(fam)} opportunities">${ok.map(x=>`<div class="addrow famrow${x===cur?' on':''}" role="option" tabindex="0" aria-selected="${x===cur}" data-n="${esc(x.n)}"><div><span class="fn">${esc(x.n)}</span> ${gp(x.s)} ${x.L.readiness?BD.rdPill(x.L.readiness):''}<div class="src">${esc(rowWhy(x))}</div></div></div>`).join('')}</div>`:''}
  ${no.length?`<div class="famno"><div class="fnh">Not here</div>${no.map(x=>{ const g=GATES.filter(k=>x.G[k][0]==='no'); return `<div class="addrow"><div>${esc(x.n)}<div class="src">${g.map(k=>`<span style="color:${GS.no[1]}">${k}</span>: ${esc(x.G[k][1])}`).join(' · ')}</div></div></div>`; }).join('')}</div>`:''}
  ${cur?`<div class="famdet"><p class="famh">About <b>${esc(cur.n)}</b> <button class="xpbtn" id="famXp">How it works <span>›</span></button></p></div>${oppBody(cur.n,c)}`:''}`;
  e.wireTabs(); BD.draw();
  document.querySelectorAll('#side .famrow').forEach(r=>{ const go=()=>oppFamily(fam,r.dataset.n,true); r.onclick=go; r.onkeydown=ev=>{ if(ev.key==='Enter'||ev.key===' '){ ev.preventDefault(); go(); } }; });
  const xb=$('#famXp'); if(xb&&cur) xb.onclick=()=>BD.explain&&BD.explain.open('opp:'+cur.n);
  if(cur) opp3d(cur.n,c); else e.show3d('model',{site:c.f});
  if(scroll) setTimeout(()=>{ const h=document.querySelector('#side .famh'); if(h) h.scrollIntoView({block:'start',behavior:'smooth'}); },120); }
function oppRest(list){ const c=ctx(), e=c.e; BD.S.view2='tab';
  const no=list.filter(o=>o.s==='no');
  $('#side').innerHTML=e.tabBar('opp')+`<h2>Not here</h2><p class="lead">${no.length?`<span class="k">${no.length} of ${list.length}</span> opportunities fail at least one gate at this site.`:'No opportunity fails outright here.'}</p>
  ${no.map(o=>{ const g=GATES.filter(k=>o.G[k][0]==='no'); return `<div class="addrow"><div>${esc(o.n)}<div class="src">${g.map(k=>`<span style="color:${GS.no[1]}">${k}</span>: ${esc(o.G[k][1])}`).join(' · ')}</div></div></div>`; }).join('')}`;
  e.wireTabs(); BD.draw(); e.show3d('model',{site:c.f}); }
Object.assign(BD,{oppPrep,oppScreen,oppStep,oppRest,oppFamily,oppFams:FAM.map(f=>f[0]),oppGates:GS,oppGatesFor:n=>{ const c=ctx(), g=gates(n,c); return Object.assign(g,{s:summary(g.G),c,order:GATES,fam:(ORDER.find(o=>o.n===n)||{}).fam}); }});
BD.oppCard=oppCard; BD.oppFamList=f=>((FAM.find(x=>x[0]===f)||[])[1]||[]).slice(); BD.opp3d=n=>opp3d(n,ctx());
BD.tabOverride=Object.assign(BD.tabOverride||{},{opps2:oppIndex});
})();
