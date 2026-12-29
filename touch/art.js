(function(){
  let serial=0;
  const wrap=body=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" aria-hidden="true">${body}</svg>`;
  function icon(name,color='#39d9ee'){
    const id='art'+(++serial),g=`<defs><linearGradient id="${id}" x1="15%" y1="10%" x2="90%" y2="95%"><stop stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity=".48"/></linearGradient></defs>`;
    const fill=`url(#${id})`;
    const shapes={
      bottle:`<rect x="38" y="8" width="24" height="11" rx="4" fill="${color}"/><path d="M38 24v8L27 44v37q0 10 10 10h26q10 0 10-10V44L62 32v-8z" fill="${fill}" stroke="${color}" stroke-width="2"/><path d="M35 48v27" stroke="white" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/><rect x="32" y="54" width="36" height="22" rx="3" fill="#07111c" fill-opacity=".35"/><path d="M44 65h12M50 59v12" stroke="white" stroke-width="2.5" stroke-linecap="round"/>`,
      bulb:`<path d="M31 45a19 19 0 1 1 38 0c0 12-10 15-10 26H41c0-11-10-14-10-26z" fill="${fill}"/><path d="M42 78h16M44 85h12M50 10v8M17 24l7 6M8 48h11M83 24l-7 6M81 48h11" stroke="${color}" stroke-width="4" stroke-linecap="round"/>`,
      bolt:`<path d="M57 7 20 58h27l-4 35 38-52H54z" fill="${fill}" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>`,
      headset:`<path d="M22 58V46a28 28 0 0 1 56 0v12" stroke="${color}" stroke-width="7" stroke-linecap="round"/><rect x="17" y="46" width="18" height="34" rx="7" fill="${fill}"/><rect x="65" y="46" width="18" height="34" rx="7" fill="${fill}"/><path d="M74 79q-3 12-20 12" stroke="${color}" stroke-width="4"/><rect x="43" y="85" width="15" height="8" rx="4" fill="${color}"/>`,
      leaf:`<path d="M81 14C30 13 11 37 25 66s46 16 53-8c4-15 3-31 3-44z" fill="${fill}"/><path d="M21 88q10-34 44-55M41 60l-7-16M55 46l18 3" stroke="${color}" stroke-width="4" stroke-linecap="round"/>`,
      star:`<path d="m50 8 13 27 30 4-22 21 6 31-27-15-27 15 6-31L7 39l30-4z" fill="${fill}" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>`,
      question:`<rect x="13" y="9" width="74" height="82" rx="16" fill="#142b3e" stroke="${color}" stroke-width="1.5"/><path d="M37 35q1-13 15-13t14 13c0 9-13 10-13 21" stroke="${color}" stroke-width="8" stroke-linecap="round"/><circle cx="53" cy="72" r="4.5" fill="${color}"/>`,
      target:`<circle cx="50" cy="50" r="42" fill="#edf8ff"/><circle cx="50" cy="50" r="32" fill="${color}"/><circle cx="50" cy="50" r="21" fill="#edf8ff"/><circle cx="50" cy="50" r="11" fill="#ed4da8"/>`,
      reaction:`${Array.from({length:9},(_,i)=>`<circle cx="${20+(i%3)*30}" cy="${20+Math.floor(i/3)*30}" r="12" fill="${i===5?'#ed4da8':'#122a3a'}" stroke="${i===5?'#f89ed2':color}" stroke-width="1.5"/>`).join('')}`,
      cards:`<g transform="rotate(-12 36 52)"><rect x="14" y="18" width="45" height="68" rx="7" fill="#143449" stroke="${color}" stroke-width="2"/><path d="m36 37 12 14-12 14-12-14z" stroke="${color}" stroke-width="2"/></g><g transform="rotate(12 67 50)"><rect x="43" y="12" width="44" height="68" rx="7" fill="#21455a" stroke="#b7a0ff" stroke-width="2"/><path d="m65 26 5 11 12 2-9 8 2 13-10-6-10 6 2-13-9-8 12-2z" fill="#ffac55"/></g>`,
      puzzle:`<path d="M14 14h31v15a9 9 0 1 1 12 0V14h29v30H70a9 9 0 1 0 0 12h16v30H55V70a9 9 0 1 1-12 0v16H14V56h15a9 9 0 1 0 0-12H14z" fill="${fill}" stroke="${color}" stroke-width="2"/>`,
      fruit:`<circle cx="48" cy="56" r="32" fill="#ffac55"/><path d="M48 24q-2-11 7-18" stroke="#b6d776" stroke-width="5" stroke-linecap="round"/><path d="M52 17q14-16 28-4-10 16-28 4" fill="#bcf17e"/><path d="M21 70 79 41" stroke="#07111c" stroke-width="5"/><path d="M13 77 86 36" stroke="${color}" stroke-width="2" stroke-linecap="round"/>`
    };
    return wrap(g+(shapes[name]||shapes.star));
  }
  function fruit(name){
    const defs='<defs><radialGradient id="f" cx="30%" cy="22%" r="80%"><stop stop-color="#ffca62"/><stop offset="1" stop-color="#f17b23"/></radialGradient><radialGradient id="a" cx="30%" cy="25%" r="85%"><stop stop-color="#d5f774"/><stop offset="1" stop-color="#61a626"/></radialGradient><radialGradient id="r" cx="30%" cy="20%" r="80%"><stop stop-color="#ff7593"/><stop offset="1" stop-color="#cf294c"/></radialGradient></defs>';
    const dots=Array.from({length:19},(_,i)=>`<circle cx="${22+(i*23)%57}" cy="${32+(i*17)%46}" r=".9" fill="#fff" fill-opacity=".22"/>`).join('');
    const leaf='<path d="M52 20Q61 0 80 11Q72 29 52 20" fill="#83c84b"/><path d="m52 20 15-7" stroke="#b7ed74" stroke-width="2"/>';
    const bodies={
      orange:`<circle cx="50" cy="56" r="35" fill="url(#f)"/>${dots}<path d="M50 23v-9" stroke="#6b8c34" stroke-width="5" stroke-linecap="round"/>${leaf}<path d="M28 40q4-7 12-8" stroke="#fff" stroke-opacity=".45" stroke-width="4" stroke-linecap="round"/>`,
      apple:`<path d="M50 28C14 8 6 46 19 73s34 15 34 15c27 12 44-29 32-48-8-14-19-17-35-12z" fill="url(#a)"/><path d="M49 28q0-18 8-20" stroke="#6c542f" stroke-width="5" stroke-linecap="round"/>${leaf}${dots}<path d="M28 43v14" stroke="#fff" stroke-opacity=".35" stroke-width="5" stroke-linecap="round"/>`,
      lime:`<ellipse cx="50" cy="54" rx="35" ry="31" transform="rotate(-20 50 54)" fill="url(#a)"/><path d="m17 60-5 6m72-24 5-6" stroke="#9ad24f" stroke-width="6" stroke-linecap="round"/>${dots}`,
      strawberry:`<path d="M18 42c6-25 56-25 64 0 7 25-25 54-32 54S10 67 18 42z" fill="url(#r)"/><path d="m50 29-22-15 3 19-18-5 11 14 25-8 24 10 10-18-20 5 5-19z" fill="#80c84c"/>${Array.from({length:15},(_,i)=>`<ellipse cx="${28+(i*13)%44}" cy="${44+Math.floor(i/4)*11}" rx="1.5" ry="2.7" fill="#ffcc71" transform="rotate(15 50 50)"/>`).join('')}`,
      watermelon:`<path d="M12 25h76c0 36-16 68-38 68S12 61 12 25" fill="#63b64f"/><path d="M17 26h66c-1 32-15 59-33 59S18 58 17 26" fill="#d1ee9d"/><path d="M22 27h56c-2 27-14 50-28 50S24 54 22 27" fill="#f75a71"/><g fill="#542731"><ellipse cx="35" cy="42" rx="2" ry="4"/><ellipse cx="62" cy="42" rx="2" ry="4"/><ellipse cx="47" cy="57" rx="2" ry="4"/><ellipse cx="54" cy="35" rx="2" ry="4"/></g>`
    };
    return wrap(defs+bodies[name]);
  }
  function picture(){
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 900"><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#b9f5ff"/><stop offset="1" stop-color="#50c9db"/></linearGradient><linearGradient id="b"><stop stop-color="#078391"/><stop offset=".28" stop-color="#3bd2d5"/><stop offset=".7" stop-color="#088e9b"/><stop offset="1" stop-color="#05606d"/></linearGradient><linearGradient id="cap"><stop stop-color="#8fa6ac"/><stop offset=".4" stop-color="#f6fbf8"/><stop offset="1" stop-color="#6b828b"/></linearGradient></defs><rect width="900" height="900" fill="url(#bg)"/><path d="M0 700Q200 130 900 30V650Q580 900 0 900" fill="#ed4da8"/><circle cx="760" cy="180" r="185" fill="#fff" opacity=".12"/><ellipse cx="445" cy="764" rx="270" ry="66" fill="#07364f" opacity=".18"/><path d="M165 740v110q260 75 570-4V740" fill="#45b7cc"/><ellipse cx="450" cy="740" rx="285" ry="70" fill="#94e5ef"/><path d="M340 312v-74h220v74l37 52v323q0 43-49 43H352q-49 0-49-43V364z" fill="url(#b)"/><rect x="340" y="234" width="220" height="83" rx="20" fill="url(#cap)"/><path d="M355 253v-61a95 95 0 0 1 190 0v61" stroke="#075361" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M324 392v262" stroke="#d4ffff" stroke-width="10" stroke-linecap="round" opacity=".45"/><rect x="346" y="439" width="208" height="122" rx="10" fill="#07616e" opacity=".78"/><path d="m450 466 16 25 30 9-30 10-16 25-15-25-30-10 30-9z" fill="#b9f5ff"/><g fill="#083b50" font-family="Arial,sans-serif" font-weight="700"><text x="55" y="78" font-size="25" letter-spacing="5">TU MARCA SE JUEGA</text><text x="55" y="125" font-size="18" font-weight="400" letter-spacing="3">PARALEL VR</text></g></svg>`;
  }
  const uri=svg=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  window.ParalelArt={icon,fruit,picture,uri};
})();
