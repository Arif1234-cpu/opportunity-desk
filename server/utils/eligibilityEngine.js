/**
 * OpportunityDesk Transparent Eligibility Matching Engine
 * 
 * Strict rule-based evaluation.
 * Outcomes:
 * 1. POTENTIAL_MATCH: All known criteria are satisfied.
 * 2. NEEDS_CHECKING: Missing required profile fields, department-level condition, or uncertain source data.
 * 3. NOT_MATCHED: At least one explicitly stated requirement is not met.
 * 
 * Never guarantees eligibility. Never assumes unspecified criteria are met.
 */

export const OUTCOMES = {
  POTENTIAL_MATCH: 'POTENTIAL_MATCH',
  NEEDS_CHECKING: 'NEEDS_CHECKING',
  NOT_MATCHED: 'NOT_MATCHED'
};

export function evaluateEligibility(scholarship, profile = {}) {
  const criteriaBreakdown = [];
  let isNotMatched = false;
  let hasNeedsChecking = false;

  const parsed = scholarship.parsedCriteria || {};
  const {
    institution = '',
    state = '',
    course = '',
    yearOfStudy = '',
    marksPercent = null,
    annualIncome = null,
    gender = '',
    socialCategory = '',
    parentOccupation = '',
    otherScholarshipMonthly = 0,
    community = ''
  } = profile;

  // 1. Institution Check
  if (parsed.institutions && parsed.institutions.length > 0) {
    const requiresAmu = parsed.institutions.some(i => i.toLowerCase().includes('amu') || i.toLowerCase().includes('aligarh muslim university'));
    if (requiresAmu) {
      if (!institution) {
        hasNeedsChecking = true;
        criteriaBreakdown.push({
          criterion: 'Institution',
          status: 'uncertain',
          reason: 'Scholarship requires enrolled AMU student. No institution specified in your profile.'
        });
      } else if (institution.toLowerCase().includes('amu') || institution.toLowerCase().includes('aligarh muslim university')) {
        criteriaBreakdown.push({
          criterion: 'Institution',
          status: 'passed',
          reason: `Matches bonafide AMU student requirement (${institution}).`
        });
      } else {
        isNotMatched = true;
        criteriaBreakdown.push({
          criterion: 'Institution',
          status: 'failed',
          reason: `Restricted to AMU students. You selected "${institution}".`
        });
      }
    } else {
      criteriaBreakdown.push({
        criterion: 'Institution',
        status: 'passed',
        reason: 'Open to recognised institutions across India / eligible institutions.'
      });
    }
  }

  // 2. State Domicile Check
  if (parsed.states && parsed.states.length > 0) {
    if (!state) {
      hasNeedsChecking = true;
      criteriaBreakdown.push({
        criterion: 'State Domicile',
        status: 'uncertain',
        reason: `Restricted to residents of ${parsed.states.join(', ')}. No state domicile provided in profile.`
      });
    } else {
      const matchState = parsed.states.some(s => s.toLowerCase() === state.toLowerCase());
      if (matchState) {
        criteriaBreakdown.push({
          criterion: 'State Domicile',
          status: 'passed',
          reason: `Your state domicile (${state}) is eligible.`
        });
      } else {
        isNotMatched = true;
        criteriaBreakdown.push({
          criterion: 'State Domicile',
          status: 'failed',
          reason: `Requires domicile in ${parsed.states.join(', ')}. Your profile indicates ${state}.`
        });
      }
    }
  }

  // 3. Gender Check
  if (parsed.gender && parsed.gender.toLowerCase() !== 'all') {
    const requiredGender = parsed.gender.toLowerCase();
    if (!gender) {
      hasNeedsChecking = true;
      criteriaBreakdown.push({
        criterion: 'Gender',
        status: 'uncertain',
        reason: `Scholarship is specifically for ${parsed.gender} students. No gender specified in your profile.`
      });
    } else if (gender.toLowerCase() === requiredGender || (requiredGender === 'female' && gender.toLowerCase() === 'girl')) {
      criteriaBreakdown.push({
        criterion: 'Gender',
        status: 'passed',
        reason: `Matches gender criteria (${parsed.gender}).`
      });
    } else {
      isNotMatched = true;
      criteriaBreakdown.push({
        criterion: 'Gender',
        status: 'failed',
        reason: `Exclusive to ${parsed.gender} candidates.`
      });
    }
  }

  // 4. Course Check
  if (parsed.courses && parsed.courses.length > 0) {
    if (!course) {
      hasNeedsChecking = true;
      criteriaBreakdown.push({
        criterion: 'Eligible Course',
        status: 'uncertain',
        reason: `Specific to ${parsed.courses.join(' / ')}. No course selected in profile.`
      });
    } else {
      const courseNorm = course.toLowerCase();
      const courseMatches = parsed.courses.some(c => {
        const cNorm = c.toLowerCase();
        if (cNorm === 'degree' || cNorm === 'undergraduate') {
          return courseNorm.includes('b.tech') || courseNorm.includes('bachelor') || courseNorm.includes('ug') || courseNorm.includes('be') || courseNorm.includes('bsc') || courseNorm.includes('ba');
        }
        return courseNorm.includes(cNorm) || cNorm.includes(courseNorm);
      });

      if (courseMatches) {
        criteriaBreakdown.push({
          criterion: 'Eligible Course',
          status: 'passed',
          reason: `Your course (${course}) matches eligible disciplines.`
        });
      } else {
        isNotMatched = true;
        criteriaBreakdown.push({
          criterion: 'Eligible Course',
          status: 'failed',
          reason: `Restricted to: ${parsed.courses.join(', ')}. Your course is "${course}".`
        });
      }
    }
  }

  // 4b. Excluded Courses
  if (parsed.excludedCourses && parsed.excludedCourses.length > 0 && course) {
    const isExcluded = parsed.excludedCourses.some(exc => course.toLowerCase().includes(exc.toLowerCase()));
    if (isExcluded) {
      isNotMatched = true;
      criteriaBreakdown.push({
        criterion: 'Course Exclusion',
        status: 'failed',
        reason: `Students in ${parsed.excludedCourses.join(', ')} are explicitly excluded.`
      });
    }
  }

  // 5. Year of Study Check
  if (parsed.studyYears && !parsed.studyYears.includes('Any')) {
    if (!yearOfStudy) {
      hasNeedsChecking = true;
      criteriaBreakdown.push({
        criterion: 'Year of Study',
        status: 'uncertain',
        reason: `Applies to ${parsed.studyYears.join(' or ')}. No year of study provided in profile.`
      });
    } else {
      const matchesYear = parsed.studyYears.some(y => yearOfStudy.toLowerCase().includes(y.toLowerCase()) || y.toLowerCase().includes(yearOfStudy.toLowerCase()));
      if (matchesYear) {
        criteriaBreakdown.push({
          criterion: 'Year of Study',
          status: 'passed',
          reason: `Matches required year of study (${yearOfStudy}).`
        });
      } else {
        isNotMatched = true;
        criteriaBreakdown.push({
          criterion: 'Year of Study',
          status: 'failed',
          reason: `Eligible for ${parsed.studyYears.join(', ')}. Your year of study is "${yearOfStudy}".`
        });
      }
    }
  }

  // 5b. Excluded Years (e.g. Final year excluded)
  if (parsed.excludedYears && yearOfStudy) {
    const isExcludedYear = parsed.excludedYears.some(ey => yearOfStudy.toLowerCase().includes(ey.toLowerCase()));
    if (isExcludedYear) {
      isNotMatched = true;
      criteriaBreakdown.push({
        criterion: 'Academic Year Exclusion',
        status: 'failed',
        reason: `Explicitly excludes ${parsed.excludedYears.join(', ')}.`
      });
    }
  }

  // 6. Minimum Marks / CPI Check
  if (parsed.minMarksPercent) {
    if (marksPercent === null || marksPercent === undefined || marksPercent === '') {
      hasNeedsChecking = true;
      criteriaBreakdown.push({
        criterion: 'Academic Performance',
        status: 'uncertain',
        reason: `Requires minimum ${parsed.minMarksPercent}%. No percentage or CPI entered.`
      });
    } else {
      const marks = Number(marksPercent);
      if (marks >= parsed.minMarksPercent) {
        criteriaBreakdown.push({
          criterion: 'Academic Performance',
          status: 'passed',
          reason: `Your score (${marks}%) meets the minimum threshold (${parsed.minMarksPercent}%).`
        });
      } else {
        isNotMatched = true;
        criteriaBreakdown.push({
          criterion: 'Academic Performance',
          status: 'failed',
          reason: `Requires at least ${parsed.minMarksPercent}%. Your entered score is ${marks}%.`
        });
      }
    }
  }

  // 7. Maximum Family Income Limit Check
  if (parsed.maxIncome) {
    if (annualIncome === null || annualIncome === undefined || annualIncome === '') {
      hasNeedsChecking = true;
      criteriaBreakdown.push({
        criterion: 'Family Income Limit',
        status: 'uncertain',
        reason: `Annual family income must not exceed ₹${parsed.maxIncome.toLocaleString('en-IN')}. Income not provided.`
      });
    } else {
      const inc = Number(annualIncome);
      if (inc <= parsed.maxIncome) {
        criteriaBreakdown.push({
          criterion: 'Family Income Limit',
          status: 'passed',
          reason: `Your family income (₹${inc.toLocaleString('en-IN')}) is within the ceiling (₹${parsed.maxIncome.toLocaleString('en-IN')}).`
        });
      } else {
        isNotMatched = true;
        criteriaBreakdown.push({
          criterion: 'Family Income Limit',
          status: 'failed',
          reason: `Maximum annual family income allowed is ₹${parsed.maxIncome.toLocaleString('en-IN')}. Your income is ₹${inc.toLocaleString('en-IN')}.`
        });
      }
    }
  }

  // 8. Other Scholarship Aid Limit (e.g. MSUS Rule: ≤ ₹1,000/mo)
  if (parsed.maxOtherScholarshipPerMonth !== undefined) {
    const otherAid = Number(otherScholarshipMonthly || 0);
    if (otherAid > parsed.maxOtherScholarshipPerMonth) {
      isNotMatched = true;
      criteriaBreakdown.push({
        criterion: 'Existing Financial Aid Ceiling',
        status: 'failed',
        reason: `Applicant must not receive other aid exceeding ₹${parsed.maxOtherScholarshipPerMonth}/month. You entered ₹${otherAid}/month.`
      });
    } else {
      criteriaBreakdown.push({
        criterion: 'Existing Financial Aid Ceiling',
        status: 'passed',
        reason: `Existing external aid is within the ₹${parsed.maxOtherScholarshipPerMonth}/month ceiling.`
      });
    }
  }

  // 9. Specific Parent Occupation (e.g. Heavy vehicle driver for JK Tyre)
  if (parsed.parentOccupation) {
    if (!parentOccupation) {
      hasNeedsChecking = true;
      criteriaBreakdown.push({
        criterion: 'Parent Occupation',
        status: 'uncertain',
        reason: `Strictly for children of ${parsed.parentOccupation}. Not specified in profile.`
      });
    } else if (parentOccupation.toLowerCase().includes(parsed.parentOccupation.toLowerCase())) {
      criteriaBreakdown.push({
        criterion: 'Parent Occupation',
        status: 'passed',
        reason: `Matches required parent occupation: ${parsed.parentOccupation}.`
      });
    } else {
      isNotMatched = true;
      criteriaBreakdown.push({
        criterion: 'Parent Occupation',
        status: 'failed',
        reason: `Only for children of ${parsed.parentOccupation}.`
      });
    }
  }

  // 10. Community / Social Group Check
  if (parsed.socialCategories && parsed.socialCategories.length > 0) {
    if (!socialCategory) {
      hasNeedsChecking = true;
      criteriaBreakdown.push({
        criterion: 'Social Category',
        status: 'uncertain',
        reason: `Requires belonging to ${parsed.socialCategories.join(', ')}. None specified in profile.`
      });
    } else if (parsed.socialCategories.some(c => c.toLowerCase() === socialCategory.toLowerCase())) {
      criteriaBreakdown.push({
        criterion: 'Social Category',
        status: 'passed',
        reason: `Matches eligible social category (${socialCategory}).`
      });
    } else {
      isNotMatched = true;
      criteriaBreakdown.push({
        criterion: 'Social Category',
        status: 'failed',
        reason: `Reserved for ${parsed.socialCategories.join(', ')}. Your profile indicates ${socialCategory}.`
      });
    }
  }

  // Determine overall outcome
  let outcome = OUTCOMES.POTENTIAL_MATCH;
  let summary = 'All known criteria appear to fit your student profile.';

  if (isNotMatched) {
    outcome = OUTCOMES.NOT_MATCHED;
    summary = 'At least one explicitly stated requirement is not met.';
  } else if (hasNeedsChecking || criteriaBreakdown.length === 0) {
    outcome = OUTCOMES.NEEDS_CHECKING;
    summary = 'Important eligibility information is missing or needs direct verification.';
  }

  return {
    outcome,
    summary,
    criteriaBreakdown,
    repayableNote: parsed.repayable ? 'Notice: This opportunity is an interest-free repayable loan (Qard-e-Hasna), not a grant.' : null
  };
}
