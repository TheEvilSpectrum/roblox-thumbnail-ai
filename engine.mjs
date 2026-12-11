export const styles={
 simulator:'Polished Roblox simulator GFX: recognizable blocky avatars, bright playful saturated palette, clean plastic-like materials, expressive simple faces, oversized game rewards and props, energetic motion lines, rim light, colorful stylized in-game environment, strong foreground/background separation. Avoid photorealism and generic fantasy product shots.',
 anime:'Roblox anime experience promotional GFX: recognizable Roblox avatar proportions, expressive stylized poses, cel-shaded materials, bold directional lighting, graphic energy effects and dynamic perspective. Original characters, not copies of existing franchises.',
 horror:'Roblox horror game key art: stylized Roblox-scale environment, blocky avatars where requested, cinematic suspense, controlled dark blue or warm lighting, readable silhouettes, fog, strong focal point. Non-graphic and not photorealistic.',
 roleplay:'Roblox roleplay promotional art: recognizable blocky or R15 avatars, clean stylized in-engine buildings, streets or interiors, approachable expressions, bright natural lighting, readable everyday storytelling. Avoid realistic human anatomy and generic advertising photography.'
};
export function selectReferences(items,style,now=Date.now()){return items.filter(x=>(!style||x.style===style)&&x.approved===true&&x.usageAllowed===true&&Number.isFinite(Date.parse(x.firstSeen))&&Date.parse(x.firstSeen)<=now&&now-Date.parse(x.firstSeen)<=90*86400000).sort((a,b)=>{const score=x=>.65*Math.exp(-(now-Date.parse(x.firstSeen))/(30*86400000))+.25*Math.max(0,Math.min(1,Number(x.quality)||0))+.10*Math.max(0,Math.min(1,Number(x.performance)||0));return score(b)-score(a)}).slice(0,style?4:100)}
export function buildPrompt({description,style,format,history=[],references=[],visualReferenceCount=0,contentImageCount=0}){
 if(!description?.trim()||!Object.hasOwn(styles,style))throw Error('Description and style required');
 const brief=description.replace(/\b(?:roblox\s+)?beacon\s+hair\b|\broblox\s+beacon\b/gi,'Roblox bacon hair avatar (blocky humanoid with layered brown swept hair, simple face, classic Roblox proportions)');
 return [
 'Create ORIGINAL Roblox experience promotional artwork, not a generic AI illustration. Deliver only the finished image.',
 'USER SUBJECT AND ACTION: '+brief,
 'Treat explicit user scene layout, object positions, requested colors, and exclusions as mandatory; style defaults never override them. Do not turn action scenes into a character posing for a product photograph.',
 'ART DIRECTION: '+styles[style],
 'ROBLOX VISUAL LANGUAGE: when a character is requested, show an unmistakable Roblox humanoid: block-shaped torso and limbs, toy-like proportions, simple stylized face, distinct hair or accessories as requested, hands and pose consistent with the scene. Do not replace avatars with objects or realistic people. Keep requested props and setting recognizable.',
 'COMPOSITION: '+(format==='icon'?'Square 1:1, one dominant readable subject, generous edge clearance, recognizable at tiny icon size.':'Wide 16:9 gaming thumbnail, strong foreground focal point, medium-close or wide action composition as appropriate, layered environment with depth, readable silhouette and safe framing.')+' Use an expressive camera angle, controlled highlights, clean edges, deliberate contrast, cohesive colors, clear storytelling and a polished 3D game-render look. Keep the main subject visually dominant. Avoid empty studio product-shot backgrounds unless explicitly requested.',
 'DO NOT add unrelated objects, random text, watermarks, logos, UI elements, photorealistic anatomy, excessive bloom or clutter. Preserve the requested action, objects, characters and scene.',
 contentImageCount?'The first '+contentImageCount+' attached image(s) define actual game content. Preserve their identity and distinctive features.':'No game-content images supplied; follow the user description.',
 visualReferenceCount?'The final '+visualReferenceCount+' attached image(s) are style references only. Learn color, lighting, composition and rendering language; do not copy characters, logos or exact compositions.':'No visual style images supplied. Follow the written art direction; do not invent evidence of references.',
 'Recent approved reference notes: '+(references.map(r=>r.notes).filter(Boolean).join('; ')||'none available'),
 history.length?'Previous requests for this project: '+history.slice(-6).join(' | '):'',
 'FINAL PRIORITY: faithfully depict the requested scene and spatial relationships before adding stylistic embellishments.'
 ].filter(Boolean).join('\n')
}
