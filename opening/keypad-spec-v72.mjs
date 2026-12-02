/** Physical keypad housing, seated buttons and contact face in metres. */
export const ENTRY_CODE=Object.freeze([1,5,8,3]);
export const KEYPAD_V173=Object.freeze({wallZ:-22.05,housingBack:-22.052,housingFront:-21.72,keyDepth:.025,keyRestZ:-21.710,travel:.008,labelOffset:.0135,screenZ:-21.691});
export const keypadCenter=(digit,press=0)=>{
 if(!Number.isInteger(digit)||digit<1||digit>9)throw Error('Invalid access key');
 const index=digit-1,p=KEYPAD_V173;
 return [13.52+(index%3)*.13,1.30-Math.floor(index/3)*.11,p.keyRestZ+p.labelOffset-p.travel*Math.max(0,Math.min(1,press))];
};
