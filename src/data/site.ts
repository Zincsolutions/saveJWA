// All facts on the site live here, each with its source, so they are easy to update.

export const sources = {
  myNewsLA: {
    label: "MyNewsLA, Dec 1, 2026",
    url: "https://mynewsla.com/orange-county/2026/12/01/supervisors-rename-john-wayne-airport-to-orange-county-airport/",
  },
  fox: {
    label: "Fox News",
    url: "https://www.foxnews.com/entertainment/john-wayne-airport-renamed-after-orange-county-board-vote",
  },
  board: { label: "board.oc.gov", url: "https://board.oc.gov/about-board" },
  ocairHistory: { label: "OC Airport history", url: "https://www.ocair.com/about/news-info/jwa-overview/history/" },
  ocairStatue: { label: "John Wayne statue", url: "https://www.ocair.com/about/news-info/jwa-overview/john-wayne-statue" },
  wikipedia: { label: "Wikipedia", url: "https://en.wikipedia.org/wiki/John_Wayne_Airport" },
};

export const xHandle = "SaveJWA";
export const publicCommentEmail = "response@ocgov.com";
export const meetingScheduleUrl = "https://board.ocgov.com/meeting-schedule";

export const decisionFacts = [
  'The Orange County Board of Supervisors voted 3 to 2 to remove John Wayne\'s name and restore the airport\'s former name, <strong>Orange County Airport</strong>.',
  'The proposal came from Board Chairman Doug Chaffee, who is termed out in January. "I\'ve only got one month left so I\'m cleaning up stuff I wanted to get done earlier," he said.',
  "Supervisors Chaffee, Katrina Foley and Vicente Sarmiento voted yes. Supervisors Don Wagner and Janet Nguyen voted no.",
  "Supervisor Nguyen questioned the cost of the change and rejected the claim that it would be insignificant. No cost estimate was presented.",
  'The 9-foot bronze statue of John Wayne stays. Chaffee called it "a work of art."',
  'The same day, U.S. Rep. Ken Calvert introduced a federal bill to require the "John Wayne Airport" name for all federal purposes.',
];

export type TimelineItem = { year: string; text: string; highlight?: boolean };
export const timeline: TimelineItem[] = [
  { year: "1923", text: "Eddie Martin leases land from James Irvine and opens the area's first airstrip and flying school." },
  { year: "1935", text: "Howard Hughes sets a world speed record flying out of the Eddie Martin Airport." },
  { year: "1939", text: "The County of Orange acquires the airfield in a land swap with the Irvine Company. It becomes Orange County Airport." },
  { year: "1967", text: "The Eddie Martin Terminal opens, built for 400,000 passengers a year." },
  { year: "1979", highlight: true, text: "<strong>June 20, 1979.</strong> The Orange County Board of Supervisors renames the airport John Wayne Airport, Orange County, to honor the late film star and Newport Beach resident, who died that month." },
  { year: "1982", text: 'A 9-foot bronze statue of "The Duke" by sculptor Robert Summers is dedicated to the County on November 4.' },
  { year: "1990", text: "The Thomas F. Riley Terminal opens. The statue moves inside, where it still greets travelers at baggage claim." },
  { year: "2020", text: "Activists demand the name be removed. The name stays." },
  { year: "2025", text: "More than 11.3 million passengers fly through SNA." },
  { year: "2026", highlight: true, text: "<strong>December 1, 2026.</strong> A 3–2 Board vote moves to erase the name." },
];

export type Supervisor = {
  name: string;
  title?: string;
  district: string;
  phone: string;
  site: string;
  vote: "keep" | "remove";
  note?: string;
  quote: string;
};

export const supervisors: Supervisor[] = [
  { name: "Janet Nguyen", district: "1st District", phone: "(714) 834-3110", site: "https://bos1.oc.gov/", vote: "keep",
    quote: 'Cited her father\'s service in South Vietnam and "The Green Berets" as meaningful to her family, and questioned the cost of the change.' },
  { name: "Don Wagner", district: "3rd District", phone: "(714) 834-3330", site: "https://bos3.oc.gov/", vote: "keep",
    quote: '"Are we going to pull down the FDR memorial in D.C.? … There is no one who can avoid the sweep of that cancel culture."' },
  { name: "Doug Chaffee", title: "Chairman", district: "4th District", phone: "(714) 834-3440", site: "https://bos4.oc.gov/", vote: "remove",
    note: "Proposed the change · Leaves office January 2027", quote: '"It doesn\'t identify the county … I want to promote the county."' },
  { name: "Katrina Foley", title: "Vice Chair", district: "5th District", phone: "(714) 834-3550", site: "https://bos5.oc.gov/", vote: "remove",
    quote: '"No one knows who John Wayne is anymore."' },
  { name: "Vicente Sarmiento", district: "2nd District", phone: "(714) 834-3220", site: "https://bos2.oc.gov/", vote: "remove",
    quote: 'Said his constituents find the name "painful" because of Wayne\'s views on race.' },
];

export const emailSubject = "Please reconsider: keep the name John Wayne Airport";
export const emailBody = `Dear Supervisors,

I am writing to ask you to reconsider the December 1, 2026 vote to remove John Wayne's name from our county airport.

The airport has carried his name since 1979. It is part of Orange County's identity, and travelers around the world know it. Changing it costs taxpayer money without any public cost estimate, and it was rushed through in the final month of the chairman's term.

Please put this item back on the agenda and keep the name John Wayne Airport.

Respectfully,
[Your name]
[Your city]`;

// PostHog analytics. Paste the public project key (starts with "phc_") and pick the region host.
export const posthogKey = "phc_oWb4DyECkJ3Y7o53rm7bvLuNnouS79DofeJp9keoWanb";
export const posthogHost = "https://us.i.posthog.com";

// Plain-language answers to what people search for. Used for the visible Q&A section and the FAQ structured data.
export const faqs: { q: string; a: string }[] = [
  { q: "Is John Wayne Airport being renamed?",
    a: "On December 1, 2026, the Orange County Board of Supervisors voted 3 to 2 to remove John Wayne's name from the county airport and restore its former name, Orange County Airport. Residents never got a public vote on the change." },
  { q: "Who voted to rename John Wayne Airport?",
    a: "Chairman Doug Chaffee (4th District), Vice Chair Katrina Foley (5th District) and Supervisor Vicente Sarmiento (2nd District) voted to remove the name. Supervisors Janet Nguyen (1st District) and Don Wagner (3rd District) voted to keep it. Chaffee proposed the change and leaves office in January 2027." },
  { q: "What is the new name of John Wayne Airport?",
    a: "The Board voted to go back to Orange County Airport, the name the airport carried from 1939 until 1979." },
  { q: "Why did the Board vote to remove John Wayne's name?",
    a: "Chaffee said the name \"doesn't identify the county\" and he wanted to promote the county. Foley said \"no one knows who John Wayne is anymore.\" Sarmiento said his constituents find the name painful because of Wayne's views on race. No cost estimate for the change was presented." },
  { q: "When was the airport named after John Wayne?",
    a: "The Orange County Board of Supervisors named it John Wayne Airport, Orange County, on June 20, 1979, to honor the film star and Newport Beach resident, who died that month. It carried the name for 47 years." },
  { q: "Will the John Wayne statue be removed?",
    a: "No. The 9-foot bronze statue of John Wayne by Robert Summers stays at the airport. Chairman Chaffee called it \"a work of art.\"" },
  { q: "Can the renaming still be stopped?",
    a: "The Board can revisit its own decisions, and a new supervisor takes Chaffee's seat in January 2027. On the same day as the vote, U.S. Rep. Ken Calvert introduced a federal bill to require the \"John Wayne Airport\" name for all federal purposes. Residents can email all five supervisors at response@ocgov.com, call their offices, and speak during public comment at Board meetings." },
  { q: "How can I tell the Board to keep the name John Wayne Airport?",
    a: "Vote in the residents' poll on this page. It asks the same question the Board voted on: No keeps the name John Wayne Airport, Yes renames it Orange County Airport. Then email the Board at response@ocgov.com or call your supervisor. Every supervisor's phone number is listed in the How They Voted section above." },
];
