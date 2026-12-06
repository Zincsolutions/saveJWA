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
  spectator: {
    label: "The Spectator, Dec 2, 2026",
    url: "https://spectator.com/article/john-wayne-airport-lost-fight-american-mind/?edition=us",
  },
  foxEthan: {
    label: "Fox News, Dec 2, 2026",
    url: "https://www.foxnews.com/media/john-wayne-son-disappointed-orange-county-votes-strip-actor-name-airport",
  },
  board: { label: "board.oc.gov", url: "https://board.oc.gov/about-board" },
  ocairHistory: { label: "OC Airport history", url: "https://www.ocair.com/about/news-info/jwa-overview/history/" },
  ocairStatue: { label: "John Wayne statue", url: "https://www.ocair.com/about/news-info/jwa-overview/john-wayne-statue" },
  wikipedia: { label: "Wikipedia", url: "https://en.wikipedia.org/wiki/John_Wayne_Airport" },
  patch: { label: "Patch, Dec 1, 2026", url: "https://patch.com/california/newportbeach/john-wayne-airport-will-be-renamed-after-divisive-vote-oc-supervisors-say" },
  cbsStatue: { label: "CBS Los Angeles, Dec 3, 2026", url: "https://www.cbsnews.com/losangeles/news/orange-county-airport-john-wayne-name-statue-remove/" },
  lawCommentary: { label: "Law Commentary, Dec 2, 2026", url: "https://www.lawcommentary.com/articles/john-wayne-airport-name-change-federal-pushback" },
  staffReport: { label: "County staff report, item S37K, Dec 1, 2026", url: "https://ocagendaext.oc.gov/ExtDocViewer/27d9e205-e4da-4b59-bd4c-017512db1eef" },
  minutesDec1: { label: "Board summary action minutes, Dec 1, 2026", url: "https://ocagendaext.oc.gov/ExtDocViewer/3668c42b-ac39-49ff-b669-22072b928fb7" },
  boardComments: { label: "board.oc.gov: meetings and public comment", url: "https://board.oc.gov/meetings-agendas" },
  summersWiki: { label: "Wikipedia: Robert Summers (artist)", url: "https://en.wikipedia.org/wiki/Robert_Summers_(artist)" },
  summersAuction: { label: "Scottsdale Art Auction: John Wayne by Robert Summers", url: "https://scottsdaleartauction.com/artwork/john-wayne-3/" },
  balboaMuseum: { label: "Balboa Island Museum archive: delivering the statue, 1982", url: "https://hub.catalogit.app/balboa-island-museum-newport-beach/folder/entry/70780940-e0ec-11ea-bfaf-ed161ecdd4a9" },
  jadeSphinx: { label: "The Jade Sphinx blog, Oct 11, 2011", url: "http://thejadesphinx.blogspot.com/2011/10/john-wayne-statue-at-john-wayne-airport.html" },
  usaToday: { label: "USA Today via Spokesman-Review, Dec 1, 2026", url: "https://www.spokesman.com/stories/2026/dec/01/john-wayne-airport-to-drop-name-after-county-board/" },
};

export const xHandle = "SaveJWA";
// Campaign Instagram account (no @). Leave empty until confirmed; the "Follow on Instagram" button stays hidden while empty.
export const instagramHandle = "savejohnwayneairport";
export const publicCommentEmail = "response@ocgov.com";
export const meetingScheduleUrl = "https://board.ocgov.com/meeting-schedule";

export const decisionFacts = [
  'The Orange County Board of Supervisors voted 3 to 2 to remove John Wayne\'s name and restore the airport\'s former name, <strong>Orange County Airport</strong>.',
  'The proposal came from Board Chairman Doug Chaffee, who is termed out in January. "I\'ve only got one month left so I\'m cleaning up stuff I wanted to get done earlier," he said.',
  "Supervisors Chaffee, Katrina Foley and Vicente Sarmiento voted yes. Supervisors Don Wagner and Janet Nguyen voted no.",
  "At the meeting, Supervisor Janet Nguyen noted that 97% of the thousands of public comments the Board received supported keeping the John Wayne name.",
  "Supervisor Nguyen questioned the cost of the change and rejected the claim that it would be insignificant. The assistant airport director told supervisors the full cost of the name change has not yet been determined.",
  "Chaffee also pointed to the 2028 Olympics, saying a name tied to the region could help promote Orange County to an international audience.",
  'Ethan Wayne, the actor\'s son and president of John Wayne Enterprises, said the family was disappointed: "While we are disappointed, we recognize that the decision rests with the Board."',
  'Chaffee said the 9-foot bronze statue "can stay. It\'s a work of art." On Dec. 3, CBS Los Angeles reported Vice Chair Foley saying the statue will be moved and that what happens to it has not been decided. The Board has made no formal decision about the statue. <a href="/statue">Read more and sign on to keep it</a>.',
  'The same day, U.S. Rep. Ken Calvert introduced the John Wayne Airport Preservation Act, which would require the airport to be known as "John Wayne Airport" for all federal purposes.',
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
    a: "Chaffee said the name \"doesn't identify the county\" and he wanted to promote the county. Foley said \"no one knows who John Wayne is anymore.\" Sarmiento said his constituents find the name painful because of Wayne's views on race. Chaffee also pointed to the 2028 Olympics as a chance to promote the region to international travelers. The airport told supervisors the full cost of the change has not yet been determined." },
  { q: "What did John Wayne's family say about the vote?",
    a: "Ethan Wayne, the actor's son and president of John Wayne Enterprises, said in a statement on John Wayne's official X account: \"While we are disappointed, we recognize that the decision rests with the Board.\" He added that the family will continue to celebrate his father's life and preserve his legacy, including the work of the John Wayne Cancer Foundation. On Fox News on Dec. 2, he said: \"I don't believe that his legacy ever depended on the name of an airport or a rotating crew that can bestow an honor and then take it away.\" He also pointed to Supervisor Janet Nguyen's point that 97% of the thousands of public comments the Board received supported keeping the John Wayne name." },
  { q: "What did the public say to the Board about renaming John Wayne Airport?",
    a: "The Board received thousands of public comments on the proposal. Supervisor Janet Nguyen noted that 97% of them supported keeping the John Wayne name. Three supervisors voted to rename the airport anyway." },
  { q: "How much will renaming John Wayne Airport cost?",
    a: "No one knows yet. At the Dec. 1 meeting, the assistant airport director told supervisors the full cost of changing the name has not been determined. Supervisor Janet Nguyen questioned the cost and rejected the claim that it would be insignificant." },
  { q: "When was the airport named after John Wayne?",
    a: "The Orange County Board of Supervisors named it John Wayne Airport, Orange County, on June 20, 1979, to honor the film star and Newport Beach resident, who died that month. It carried the name for 47 years." },
  { q: "Will the John Wayne statue be removed?",
    a: "It is not settled. Chairman Chaffee said on Dec. 1 that the statue \"can stay. It's a work of art.\" On Dec. 3, CBS Los Angeles reported that Vice Chair Katrina Foley said the statue will be moved, and Foley said what will happen to it \"has not yet been determined.\" The Board has not voted on the statue. Residents can sign on at savejohnwayneairport.com/statue to ask the Board to formally commit to keeping it at the airport." },
  { q: "Can the renaming still be stopped?",
    a: "The Board can revisit its own decisions, and a new supervisor takes Chaffee's seat in January 2027. On the same day as the vote, U.S. Rep. Ken Calvert introduced the John Wayne Airport Preservation Act, which would require the \"John Wayne Airport\" name for all federal purposes. A separate Change.org petition asking the Board to restore the name has drawn thousands of signatures. Residents can email all five supervisors at response@ocgov.com, call their offices, and speak during public comment at Board meetings." },
  { q: "How can I tell the Board to keep the name John Wayne Airport?",
    a: "Vote in the residents' poll on this page. It asks the same question the Board voted on: No keeps the name John Wayne Airport, Yes renames it Orange County Airport. Then email the Board at response@ocgov.com or call your supervisor. Every supervisor's phone number is listed in the How They Voted section above." },
];

// "In the news": real coverage only. Newest first; add new items at the top.
// date: ISO day when the article's URL or page shows it; otherwise leave it out.
export const news: { outlet: string; title: string; url: string; date?: string }[] = [
  { outlet: "Fox News", title: "John Wayne's son 'disappointed' by vote to rename Orange County airport", url: "https://www.foxnews.com/media/john-wayne-son-disappointed-orange-county-votes-strip-actor-name-airport", date: "2026-12-02" },
  { outlet: "Daily Herald", title: "Orange County will take John Wayne's name off its airport", url: "https://www.dailyherald.com/2026/12/02/orange-county-john-wayne-airport/", date: "2026-12-02" },
  { outlet: "Travelers Today", title: "John Wayne Airport Will Become Orange County Airport Again After Supervisors Vote to Drop the Actor's Name", url: "https://www.travelerstoday.com/articles/61580/20261202/john-wayne-airport-will-become-orange-county-airport-again-after-supervisors-vote-drop-actors.htm", date: "2026-12-02" },
  { outlet: "The Spokesman-Review", title: "John Wayne Airport to drop name after county board votes 3-2", url: "https://www.spokesman.com/stories/2026/dec/01/john-wayne-airport-to-drop-name-after-county-board/", date: "2026-12-01" },
  { outlet: "MyNewsLA", title: "Supervisors Revert Airport Name Back to Orange County Airport", url: "https://mynewsla.com/orange-county/2026/12/01/supervisors-rename-john-wayne-airport-to-orange-county-airport/", date: "2026-12-01" },
  { outlet: "Breitbart", title: "Orange County Board of Supervisors Vote to Rename John Wayne Airport", url: "https://www.breitbart.com/entertainment/2026/12/01/orange-county-board-of-supervisors-vote-to-rename-john-wayne-airport/", date: "2026-12-01" },
  { outlet: "Deadline", title: "Supervisors Vote To Move Forward With Removing John Wayne's Name From Orange County Airport", url: "https://deadline.com/2026/12/john-wayne-name-removed-from-airport-1237234999/" },
  { outlet: "Variety", title: "John Wayne's Name Will Be Removed From Orange County Airport After Vote", url: "https://variety.com/2026/film/news/john-wayne-name-to-be-removed-from-orange-county-airport-1236962263/" },
  { outlet: "Patch", title: "John Wayne Airport Will Be Renamed After Divisive Vote, OC Supervisors Say", url: "https://patch.com/california/newportbeach/john-wayne-airport-will-be-renamed-after-divisive-vote-oc-supervisors-say" },
];

export const petition = {
  url: "https://www.change.org/p/restore-john-wayne-airport-s-rightful-name-bring-back-the-duke",
  label: "Change.org petition",
};

// ---- John Wayne statue page (/statue) ----
// Clerk of the Board address: comments received before a meeting starts go to the supervisors and into the administrative record (board.oc.gov).
export const clerkCommentEmail = "comments@cob.oc.gov";
export const nextMeeting = { label: "Tuesday, December 15, 2026, 9:30 a.m.", short: "Dec. 15", place: "Board Hearing Room, County Administration North, 400 W. Civic Center Dr., Santa Ana" };
export const statueSubject = "Public comment for Dec. 15: keep the John Wayne statue at the airport";
export const statueEmailBody = `Dear Chairman Chaffee and Supervisors,

Please include this comment in the record for your December 15, 2026 meeting.

The nine-foot bronze statue of John Wayne by Robert Summers has stood at our county airport since it was dedicated to the County on November 4, 1982. Chairman Chaffee said on December 1 that the statue "can stay." On December 3, Vice Chair Foley was reported as saying it will be moved and that its future has not been determined.

Residents deserve a clear answer. I ask the Board to formally commit, in a public vote, that the John Wayne statue will stay where it is at the airport, and that it will not be moved, stored or given away without a public hearing.

Respectfully,
[Your name]
[Your city and ZIP]`;

export const statueFaqs: { q: string; a: string }[] = [
  { q: "Is the John Wayne statue being removed from the airport?",
    a: "No decision has been made in public. Chairman Doug Chaffee said, as reported by MyNewsLA on Dec. 1: \"We've got that big statue of him that's there and that can stay. It's a work of art.\" On Dec. 3, CBS Los Angeles reported that Vice Chair Katrina Foley said the statue will be moved, and Foley said \"it has not yet been determined as to what will happen with the statue.\" The Board's Dec. 1 action renamed the airport and does not mention the statue." },
  { q: "Where is the John Wayne statue at the airport?",
    a: "On the arrival (lower) level, between the baggage claim areas of Terminals A and B in the Thomas F. Riley Terminal. It first stood outside the old Eddie Martin Terminal and moved inside after a 1990 restoration." },
  { q: "Who made the John Wayne statue?",
    a: "Sculptor Robert Summers. John Wayne Associates commissioned the nine-foot bronze, cast at the Hoka Hey Foundry in Dublin, Texas, and it was dedicated to the County of Orange on November 4, 1982." },
  { q: "Is the statue part of the name change?",
    a: "Not on paper. The county staff report for the Dec. 1 vote directs officials to change the airport's name back to Orange County Airport and to take the steps needed to carry that out. It does not mention the statue. Crews began removing John Wayne's name from airport signs on Dec. 3." },
  { q: "How can I help keep the John Wayne statue at the airport?",
    a: "Sign on at savejohnwayneairport.com/statue, then email the Board at comments@cob.oc.gov before the Dec. 15, 2026 meeting starts at 9:30 a.m. The county says written comments received before a meeting begins go to the supervisors and become part of the meeting's administrative record. You can also speak in person or remotely during public comment." },
];
