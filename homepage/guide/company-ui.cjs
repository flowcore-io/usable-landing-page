const labels={
  en:{
    site:'Go to the main website', question:'Is this where you work?', searching:'Looking for',
    research:'Reading about your workplace…', yes:'Yes, that’s us', no:'No, use just my role', next:'Another match',
    reply:'Or tell me where you work…', excerpt:'From the website during this visit', checked:'Organisation match',source:'Workplace source', expired:'The company details have expired. Mention your employer again to refresh them.',
    reason:'If you say yes, I’ll use public information about your workplace to tailor the examples.',
    privacy:'I may check your workplace’s name with ROR, GLEIF or Wikidata outside the EU. I’ll ask before using a match.',
    omit:'an unnamed workplace',remove:'Stop using this company'
  },
  da:{
    site:'Gå til hjemmesiden', question:'Er det her, du arbejder?', searching:'Leder efter',
    research:'Læser om din arbejdsplads…', yes:'Ja, det er os', no:'Nej, brug kun mit job', next:'Vis et andet forslag',
    reply:'Eller fortæl, hvor du arbejder…', excerpt:'Fra hjemmesiden under dette besøg', checked:'Fundet arbejdsplads',source:'Kilde om arbejdspladsen', expired:'Oplysningerne er udløbet. Nævn din arbejdsplads igen for at opdatere dem.',
    reason:'Hvis du siger ja, bruger jeg offentlige oplysninger om din arbejdsplads til at tilpasse eksemplerne.',
    privacy:'Jeg kan slå arbejdspladsens navn op hos ROR, GLEIF eller Wikidata uden for EU. Jeg spørger, før jeg bruger et resultat.',
    omit:'en unavngiven arbejdsplads',remove:'Brug ikke længere denne virksomhed'
  },
  fo:{
    site:'Far á heimasíðuna', question:'Arbeiðir tú her?', searching:'Leiti eftir',
    research:'Lesi um arbeiðsplássið hjá tær…', yes:'Ja, tað eru vit', no:'Nei, brúka bara starvið', next:'Vís eitt annað uppskot',
    reply:'Ella sig mær, hvar tú arbeiðir…', excerpt:'Av heimasíðuni undir hesi vitjan', checked:'Arbeiðspláss funnið',source:'Kelda um arbeiðsplássið', expired:'Upplýsingarnar eru ov gamlar. Nevn arbeiðsplássið aftur fyri at dagføra tær.',
    reason:'Sigur tú ja, brúki eg almennar upplýsingar um arbeiðsplássið hjá tær til at laga dømini til.',
    privacy:'Eg kann leita eftir navninum á arbeiðsplássinum hjá ROR, GLEIF ella Wikidata uttan fyri ES. Eg spyrji, áðrenn eg brúki úrslitið.',
    omit:'ein ónevndan arbeiðsgevara',remove:'Brúka ikki longur hetta virkið'
  }
};
module.exports=lang=>labels[lang];
