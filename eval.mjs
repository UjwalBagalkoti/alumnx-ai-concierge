import './match.js';

// Synthetic ranking checks; these examples are not a measure of real-world match quality.
const jobs={jr:{title:'Junior Python Developer',location:'Bengaluru',text:'Python SQL, 0-2 years'},sr:{title:'Senior ML Engineer',location:'Hyderabad',text:'Python machine learning AWS, 6+ years'},fe:{title:'React Developer',location:'Remote',text:'React TypeScript JavaScript, 3 years'}};
const cases=[['fresher','Student in Bangalore. Python, SQL.','jr'],['senior ML','8 years experience. Python, machine learning, AWS. Hyderabad.','sr'],['frontend','3 years of experience in React, TypeScript, JavaScript. Pune.','fe']];
let passed=0,total=cases.length+6;
for(const[name,resume,expected]of cases){const ranked=Object.keys(jobs).map(key=>[key,scoreJob(resume,jobs[key]).score]).sort((a,b)=>b[1]-a[1]);const ok=ranked[0][0]===expected;passed+=Number(ok);console.log(`${ok?'PASS':'FAIL'} ${name}: top=${ranked[0][0]} expected=${expected}`)}
const years=extractExperienceYears('Experience: 3 years');
const noYears=extractExperienceYears('Graduated in 2022');
const unknown=scoreJob('12 years working with COBOL systems',{title:'COBOL Developer',location:'',text:'Legacy COBOL'});
const overqualified=scoreJob('12 years experience with Python and SQL',{title:'Junior Python Developer',location:'Bengaluru',text:'Python SQL, 0-2 years'});
const aliases=scoreJob('3 years experience with Python in Bengaluru',{title:'Python Developer',location:'Bangalore',text:'Python, 3 years'});
const javaTerms=extractSkills('JavaScript developer');
for(const[name,ok,detail]of [
  ['experience extraction',years===3,years],
  ['missing experience stays unknown',noYears===null,noYears],
  ['unsupported skills remain unscored',unknown.score===0&&unknown.unknown.length>=3,unknown],
  ['large seniority and experience conflicts are flagged',overqualified.summary==='Review requirements'&&overqualified.concerns.length>=2,overqualified],
  ['Bengaluru and Bangalore are treated as aliases',aliases.reasons.some(reason=>reason.includes('same listed region')),aliases],
  ['JavaScript does not falsely match Java',javaTerms.includes('JavaScript')&&!javaTerms.includes('Java'),javaTerms]
]){passed+=Number(ok);console.log(`${ok?'PASS':'FAIL'} ${name}${ok?'':`: ${JSON.stringify(detail)}`}`)}
console.log(`synthetic checks: ${passed}/${total}`);
if(passed!==total)process.exitCode=1;
