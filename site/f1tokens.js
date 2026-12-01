 
(function(){
const BD=window.BD=window.BD||{};
BD.TOK={
  pubProgram:'#F28C38', pubSupport:'#FDE5D0',
  hall:'#8C9DBD', dcSupport:'#B9C5DA', dcCirc:'#D5DCEA', dcDots:'#3D5185', dcCore:'#3D5185',
  pubCirc:'#E4E0D8', pubDots:'#1E2A47', pubCore:'#8E949C', loading:'#ABA59C', plant:'#6B7590', unassigned:'#E9ECF1',
  red:'#C0262D', violet:'#7B5EA7', navy:'#3D5185', ink:'#1E2A47', ink2:'#4A5672', mute:'#8A94AA',
   
  TYPO_ICON:{emergency_hub:'#F28C38',shelter_laundry:'#F2C230',community_pool:'#2EC4B6',warm_bath:'#8B5E3C',heat_cascade:'#F4A6B8',aquaponics:'#6CC24A',conservatory:'#ABBC33',food_hub:'#C9A26B'},
   
  TYPO_PROGRAM:{emergency_hub:'#F28C38',shelter_laundry:'#F2C230',community_pool:'#2EC4B6',warm_bath:'#8B5E3C',heat_cascade:'#F4A6B8',aquaponics:'#6CC24A',conservatory:'#ABBC33',food_hub:'#C9A26B'},
  TYPO_SUPPORT:{emergency_hub:'#FBDABF',shelter_laundry:'#FBEBBD',community_pool:'#BCECE8',warm_bath:'#DACBC1',heat_cascade:'#FBE3E8',aquaponics:'#D0EBC5',conservatory:'#E4EABE',food_hub:'#EEE1D0'},
  pubOf(typ){ return {program:(this.TYPO_PROGRAM&&this.TYPO_PROGRAM[typ])||this.pubProgram, support:(this.TYPO_SUPPORT&&this.TYPO_SUPPORT[typ])||this.pubSupport}; }
};
})();
