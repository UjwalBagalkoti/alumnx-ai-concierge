(() => {
  const SKILLS = [
    'Python', 'JavaScript', 'TypeScript', 'React', 'Node.js', 'SQL', 'PostgreSQL',
    'MySQL', 'MongoDB', 'Redis', 'GraphQL', 'REST API', 'AWS', 'Azure', 'GCP',
    'Docker', 'Kubernetes', 'Terraform', 'Linux', 'Git', 'CI/CD', 'Java', 'C++',
    'C#', '.NET', 'Go', 'Rust', 'PHP', 'Ruby', 'Swift', 'Kotlin', 'HTML', 'CSS',
    'Next.js', 'Vue', 'Angular', 'Express', 'Django', 'Flask', 'Spring', 'FastAPI',
    'machine learning', 'LLMs', 'RAG', 'LangChain', 'PyTorch', 'TensorFlow', 'NLP',
    'computer vision', 'data analysis', 'statistics', 'Power BI', 'Tableau',
    'Excel', 'Snowflake', 'Databricks', 'Hadoop', 'product management',
    'communication', 'Salesforce', 'Jira', 'Figma'
  ];
  const CITY_GROUPS = [
    ['bengaluru', 'bangalore'], ['hyderabad'], ['pune'], ['chennai'], ['mumbai'],
    ['delhi', 'gurgaon', 'gurugram', 'noida'], ['remote']
  ];
  const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const skillTerms = text => SKILLS.filter(skill =>
    new RegExp(`(?<![\\w])${escapeRegex(skill)}(?![\\w+])`, 'i').test(text || '')
  );
  const level = text => {
    if (/\b(lead|principal|staff|head)\b/i.test(text)) return 3;
    if (/\b(senior|sr\.?)\b/i.test(text)) return 2;
    if (/\b(intern|junior|fresher|graduate|trainee|student)\b/i.test(text)) return 0;
    return null;
  };
  const experienceYears = text => {
    const matches = [...String(text || '').matchAll(/(?:^|\b)(\d{1,2})\s*\+?\s*(?:years?|yrs?)(?:\s+of)?[^.\n]{0,35}?experience|experience\s*:?\s*(\d{1,2})\s*\+?\s*(?:years?|yrs?)/gi)];
    const values = matches.map(match => Number(match[1] || match[2])).filter(Number.isFinite);
    return values.length ? Math.max(...values) : null;
  };
  const experienceRequirement = text => {
    const value = String(text || '');
    const range = value.match(/(\d{1,2})\s*(?:-|to)\s*(\d{1,2})\s*(?:years?|yrs?)/i);
    if (range) return { min: Number(range[1]), max: Number(range[2]) };
    const minimum = value.match(/(?:at least|minimum of)\s*(\d{1,2})\s*(?:years?|yrs?)/i);
    if (minimum) return { min: Number(minimum[1]), max: null };
    const plus = value.match(/(\d{1,2})\s*\+\s*(?:years?|yrs?)/i);
    if (plus) return { min: Number(plus[1]), max: null };
    const plain = value.match(/(\d{1,2})\s*(?:years?|yrs?)/i);
    return plain ? { min: Number(plain[1]), max: null } : null;
  };
  const cityGroups = text => CITY_GROUPS.filter(group =>
    group.some(city => new RegExp(`\\b${escapeRegex(city)}\\b`, 'i').test(text || ''))
  ).map(group => group[0]);

  function scoreJob(resume, job) {
    const resumeText = String(resume || '');
    const roleText = [job.title, job.text].filter(Boolean).join(' ');
    const requiredSkills = skillTerms(roleText);
    const resumeSkills = skillTerms(resumeText);
    const matchedSkills = requiredSkills.filter(skill => resumeSkills.includes(skill));
    const missingSkills = requiredSkills.filter(skill => !resumeSkills.includes(skill));
    const requiredYears = experienceRequirement(job.text);
    const resumeYears = experienceYears(resumeText);
    const roleLevel = level(job.title || '');
    const candidateLevel = resumeYears === null ? level(resumeText) :
      resumeYears < 2 ? 0 : resumeYears < 5 ? 1 : resumeYears < 8 ? 2 : 3;
    const jobCities = cityGroups(job.location || '');
    const resumeCities = cityGroups(resumeText);
    let earned = 0;
    let available = 0;
    const reasons = [];
    const unknown = [];
    const concerns = [];
    const add = (weight, value, reason) => {
      available += weight;
      earned += weight * Math.max(0, Math.min(1, value));
      reasons.push(reason);
    };

    if (requiredSkills.length) {
      add(50, matchedSkills.length / requiredSkills.length,
        `Recognized skills: ${matchedSkills.length}/${requiredSkills.length} overlap`);
      if (!matchedSkills.length) concerns.push('No overlap in recognized skills');
    } else unknown.push('recognized skills');

    if (roleLevel !== null && candidateLevel !== null) {
      const gap = Math.abs(roleLevel - candidateLevel);
      add(20, Math.max(0, 1 - gap / 2), `Seniority bands differ by ${gap}`);
      if (gap >= 2) concerns.push('Seniority may differ substantially');
    } else unknown.push('seniority');

    if (requiredYears && resumeYears !== null) {
      const ratio = requiredYears.min === 0 ? 1 : Math.min(1, resumeYears / requiredYears.min);
      add(20, ratio, `Experience: role asks ${requiredYears.min}${requiredYears.max === null ? '+' : `–${requiredYears.max}`} years; resume states ${resumeYears}`);
      if (resumeYears < requiredYears.min) concerns.push('Resume experience is below the stated minimum');
      if (requiredYears.max !== null && resumeYears > requiredYears.max + 3) concerns.push('Resume experience is well above the stated range');
    } else unknown.push('experience requirement');

    if (jobCities.includes('remote')) add(10, 1, 'Location: role is remote');
    else if (jobCities.length && resumeCities.length) {
      const compatible = jobCities.some(city => resumeCities.includes(city));
      add(10, compatible ? 1 : 0, `Location: ${compatible ? 'same listed region' : 'different listed region'}`);
      if (!compatible) concerns.push('Listed locations differ');
    } else unknown.push('location');

    const score = available ? Math.round((earned / available) * (50 + available / 2)) : 0;
    const summary = unknown.length >= 2 ? 'Limited information' : concerns.length >= 2 ? 'Review requirements' : concerns.length ? 'Potential mismatch' : score >= 75 ? 'Higher overlap' : score >= 45 ? 'Some overlap' : 'Lower overlap';
    return { score, summary, reasons, concerns, unknown, matchedSkills, missingSkills, terms: matchedSkills };
  }

  Object.assign(globalThis, {
    extractSkills: skillTerms,
    extractExperienceYears: experienceYears,
    scoreJob
  });
})();
