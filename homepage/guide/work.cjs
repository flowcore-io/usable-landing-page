const copy={
 en:['Illustrative figures','Budget','Actual','Difference','Expense','Review','Reviewed','Mark reviewed','Review again','Supporting record','Draft explanation','Choose an expense to see the reasoning behind it.','Your review','Outdoors','Indoors','What you’ll need','Staff note from last time','Try another activity','Today’s play ideas','Example for staff review','Saved for next time','Keep this idea','Choose a setting','Supervise activities and check materials before use.','Selected ideas','Download notes','Your changes stay in this tab.'],
 da:['Eksempeltal','Budget','Faktisk','Afvigelse','Udgift','Gennemgå','Gennemgået','Markér som gennemgået','Gennemgå igen','Bilag','Udkast til forklaring','Vælg en udgift for at se forklaringen bag den.','Din gennemgang','Udenfor','Indenfor','Det skal I bruge','Personalets note fra sidst','Prøv en anden aktivitet','Dagens legeidéer','Eksempel til personalets vurdering','Gemt til næste gang','Gem idéen','Vælg omgivelser','Hold opsyn, og tjek materialerne inden brug.','Valgte idéer','Hent noter','Dine ændringer gemmes kun i denne fane.'],
 fo:['Dømistøl','Fíggjarætlan','Veruligt','Frávik','Útreiðsla','Kanna','Kannað','Merk sum kannað','Kanna aftur','Skjal','Uppkast til frágreiðing','Vel eina útreiðslu fyri at síggja frágreiðingina.','Tín gjøgnumgongd','Úti','Inni','Hetta skulu tit brúka','Viðmerking frá starvsfólkunum seinast','Royn annað virksemi','Hugskot til spæl í dag','Dømi til starvsfólkini at meta um','Goymt til næstu ferð','Goym hugskotið','Vel stað','Hav eftirlit og kanna tilfarið, áðrenn tit byrja.','Vald hugskot','Tak viðmerkingar niður','Broytingarnar verða bara goymdar í hesum skiljiblaði.']
};
const keys='fiction planned actual delta expense review reviewed mark reopen evidence explanation chooseExpense yourReview outside inside materials staff another ideas staffExample saved keep setting supervise selected exportNotes local'.split(' ');
module.exports=Object.fromEntries(Object.entries(copy).map(([lang,a])=>[lang,Object.fromEntries(keys.map((k,i)=>[k,a[i]]))]));

const options={
 en:['In plain language','More detail','Try this example','To do','In progress','Done','Move task','Show sample answer','Hide answer','Next question','Why choose this','Watch for','Compare options','Handover note','Remember this page on this device','Forget saved page','Open saved page','Storage unavailable','Saved on this device','Your edits stay in this tab.'],
 da:['Kort fortalt','Flere detaljer','Prøv eksemplet','Opgaver','I gang','Færdig','Flyt opgave','Vis svarforslag','Skjul svar','Næste spørgsmål','Fordel','Vær opmærksom på','Sammenlign muligheder','Overleveringsnote','Husk denne side på enheden','Glem gemt side','Åbn gemt side','Lager utilgængeligt','Gemt på enheden','Dine ændringer bliver i denne fane.'],
 fo:['Stutt greitt frá','Fleiri upplýsingar','Royn dømið','At gera','Í gongd','Liðugt','Flyt uppgávu','Vís uppskot til svar','Fjal svarið','Næsti spurningur','Fyrimunur','Gev gætur','Samanber møguleikar','Viðmerking til næsta vaktlið','Minst hesa síðuna á tólinum','Strika goymdu síðuna','Lat goymdu síðuna upp','Fái ikki goymt','Goymt á tólinum','Broytingarnar verða bara goymdar í hesum skiljiblaði.']
};
for(const [lang,items] of Object.entries(options)){
 'plain detailed tryIt todo working done move reveal hide anotherQuestion upside downside options handover remember forget restore unavailable stored local'.split(' ').forEach((key,i)=>module.exports[lang][key]=items[i]);
}
const welcome={
 en:['Personalising your experience…','Finding a good place to start…','Choosing examples for you…','Putting your page together…','Welcome to Usable','Skip intro','Stop'],
 da:['Tilpasser din oplevelse…','Finder et godt sted at starte…','Vælger eksempler til dig…','Sætter din side sammen…','Velkommen til Usable','Spring over','Stop'],
 fo:['Lagi síðuna til tín…','Finni eitt gott stað at byrja…','Velji dømi til tín…','Seti síðuna saman…','Vælkomin til Usable','Leyp um','Steðga']
};
for(const [lang,messages] of Object.entries(welcome))module.exports[lang].reception=messages;
