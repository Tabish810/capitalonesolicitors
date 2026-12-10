export const site = {
  name: 'Capital One Solicitors',
  entity: 'Capital One Services Solicitors Ltd',
  url: 'https://capitalonesolicitors.co.uk',
  phone: '01753 382782',
  tel: '+441753382782',
  email: 'info@capitalonesolicitors.co.uk',
  whatsapp: '447577002478',
  social: {
    facebook: 'https://facebook.com/share/1A8YJtrLs4',
    // Replace with the firm's profile when the client supplies it.
    instagram: 'https://instagram.com',
  },
  address: 'First Floor, Suite 2, Aurora House, 105 High Street, Slough, Berkshire, SL1 1DH',
  sra: 'https://www.sra.org.uk/consumers/register/organisation/?sraNumber=662798',
  disclaimer: 'This information is provided for general purposes only and does not constitute legal advice; you should book an appointment with a qualified solicitor for advice specific to your situation',
  checked: '9 December 2026',
  // Indexing is requested by the client; it is separate from launch approval.
  indexable: true,
  // Keep false until every item in audit/client-approval.json is approved.
  launchApproved: false,
};

export type Area = 'Immigration Law' | 'Family Law' | 'Civil Litigation' | 'Wills & Probate' | 'Motoring Law';
export const socialPreviewImage = {
  url: site.url + '/preview-image.png',
  width: 1734,
  height: 907,
  type: 'image/png',
  alt: 'Capital One Solicitors: family, divorce and immigration legal support in East London',
};
export const socialOpenGraph = {
  type: 'website' as const,
  locale: 'en_GB',
  siteName: site.name,
  images: [socialPreviewImage],
};
export const practices = [
 {title:'Immigration Law',slug:'immigration-solicitors',icon:'globe',description:'A new chapter, with the right guidance. Support with UK visas, settlement, appeals and complex immigration matters.',short:'Your future, across borders.',source:'https://www.gov.uk/browse/visas-immigration'},
 {title:'Family Law',slug:'family-solicitors',icon:'family',description:'Thoughtful advice for life’s most personal decisions. Divorce, arrangements for children and financial settlements.',short:'For the people who matter.',source:'https://www.gov.uk/browse/births-deaths-marriages/marriage-divorce'},
 {title:'Civil Litigation',slug:'civil-litigation-solicitors',icon:'scale',description:'A practical way forward when agreement feels out of reach. Resolving disputes for individuals and businesses.',short:'A clear path through disputes.',source:'https://www.gov.uk/make-court-claim-for-money'},
 {title:'Wills & Probate',slug:'wills-and-probate-solicitors',icon:'document',description:'Make space for tomorrow. Speak to us about your wishes and the support you need with an estate.',short:'Looking after your legacy.',source:'https://www.gov.uk/applying-for-probate'},
] as const;

export const commonFaqs = [
 ['How do I book a consultation?', 'Call 01753 382782 or use our enquiry form to prepare an email. Briefly describe the area of law you need help with. The team will confirm availability, the scope of the appointment and any consultation charge before you book.'],
 ['Where is your office?', 'Our registered office is at First Floor, Suite 2, Aurora House, 105 High Street, Slough, Berkshire, SL1 1DH. Please arrange an appointment before visiting. East London, Central London and the other areas listed on this website are service areas; we do not claim a physical office there.'],
 ['Can you help if I live outside Slough?', 'We welcome enquiries from East London, Central London, West London, Berkshire and further afield. Tell us where you are based and the type of help you need so we can discuss suitable arrangements.'],
 ['How much will legal advice cost?', 'The cost depends on your matter and the work involved. Ask for a written explanation of the charging basis, what is included and any additional costs before instructing us. Our pricing page is awaiting the firm’s approved fee schedule.'],
 ['What should I bring to my first appointment?', 'A short timeline, the main documents and any correspondence showing a deadline are a useful starting point. The team will explain which identification and supporting papers are needed. Please do not send sensitive documents through the general enquiry form.'],
];
