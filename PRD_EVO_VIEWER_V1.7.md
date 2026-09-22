EVO Web 3D Viewer --- Product Requirements Document (PRD)
Document: `PRD_EVO_VIEWER_V1.7_TEXTURE.md`  
Project: EVO Web 3D Viewer  
Current baseline: v1.6  
Target feature release: v1.7 --- Texture / Pattern Studio  
Status: Planning / Implementation Context  
Primary goal: Add a dedicated browser-local texture/pattern workflow
without breaking the existing v1.6 3D viewer.
---
1. Executive Summary
EVO Web 3D Viewer v1.6 currently focuses on loading and visualizing 3D
files directly in the browser. Supported formats include STL, STP/STEP,
IGES/IGS, OBJ, SKP and related formats, with additional formats such as
3MF and MTL planned.
The next major feature is a Texture / Pattern Studio.
The new feature allows users to:
Load a supported 3D model.
Select a built-in texture/pattern.
Upload a custom texture image.
Project the texture onto the 3D model.
Adjust texture mapping, smoothing, scale, rotation, offset,
height/depth and related parameters.
Preview the result interactively in the browser.
Optionally use advanced masking / surface controls.
Export the processed model as STL and 3MF.
Configure output resolution and target triangle count.
Perform all model and texture processing locally in the browser.
Important privacy principle: model files and custom texture files
must not be uploaded to the server for processing. The browser performs
the computational work locally.
The new Texture Studio must be implemented as a separate page/route
while preserving the existing v1.6 viewer.
---
2. Reference
2.1 Main visual and functional reference
BumpMesh by CNC Kitchen
https://bumpmesh.com/
The reference demonstrates a browser-based local workflow for applying
displacement textures to 3D meshes.
2.2 Technical reference
CNCKitchen/stlTexturizer
https://github.com/CNCKitchen/stlTexturizer
The repository is used as a feature and architecture reference, not as a
requirement to copy its implementation.
Relevant concepts observed from the reference include:
built-in seamless texture presets
custom displacement-map upload
texture smoothing
multiple projection modes
UV/transform controls
displacement amplitude/height
symmetric displacement
3D displacement preview
angle/surface masking
adaptive subdivision
QEM decimation
mesh diagnostics
wireframe mode
perspective view
STL export
3MF export
output resolution
output triangle target
light/dark theme
multilingual interface
undo/redo
local-only processing
If code from a third-party project is ever reused, its license and
attribution requirements must be checked before integration. Prefer
implementing the required behavior independently.
---
3. Existing v1.6 Baseline
The project already contains a working v1.6 application.
The existing viewer must remain functional.
Current project characteristics:
Vanilla HTML
Vanilla CSS
Vanilla JavaScript
Three.js
OCCT / WASM-related CAD processing
PHP API
SQLite database
local browser-side 3D processing
optional Node.js development server
`.htaccess` security rules
live deployment on InfinityFree for testing
Existing backend functionality includes:
global counter
increment counter API
upload/history metadata API
version history
SQLite storage
secure API response handling
The existing APIs such as:
`get-counter.php`
`increment-counter.php`
`upload-history.php`
`version-history.php`
must not be removed.
The existing counter/history functionality must continue to work after
v1.7 is introduced.
---
4. Important Existing Reference Folder: `ctxV1.7`
The project already contains a folder named:
``` text
ctxV1.7/
```
This folder contains an existing Texture feature implementation.
VERY IMPORTANT
`ctxV1.7` is a REFERENCE / CONTEXT FOLDER ONLY.
It contains an earlier or incomplete implementation of the full Texture
feature.
It may contain useful:
UI ideas
controls
algorithms
texture presets
projection logic
export logic
interaction patterns
existing code that can be inspected
assets
layout references
However:
> **DO NOT directly modify `ctxV1.7` as the production implementation.**
The AI/agent should inspect `ctxV1.7` to understand what has already
been built, then implement/fix the feature in the actual v1.7
application structure.
Treat `ctxV1.7` as a reference source, not the production target.
The production code should be created/updated outside `ctxV1.7`.
---
5. Product Goals
Primary Goals
G1 --- Preserve the existing viewer
v1.6 functionality must remain intact.
No regression to:
model loading
model replacement
reset view
recent files
CAD visualization
STL visualization
existing controls
API counter
upload history
SQLite database
security configuration
G2 --- Add Texture Studio
Create a dedicated texture/pattern page.
Suggested route:
``` text
/texture
```
The exact implementation may use History API routing, server rewrite
rules, or another suitable approach.
The visible URL should preferably be:
``` text
https://domain/texture
```
rather than:
``` text
https://domain/texture.html
```
or:
``` text
https://domain/index.html?texture=true
```
G3 --- Browser-local processing
The model and texture should remain inside the browser.
No model upload is required for the texture workflow.
The server may still be used for:
counter
anonymous metadata
version information
static assets
application configuration that is safe to expose
But the actual model/texture processing must remain client-side.
G4 --- Security-first implementation
File input must be treated as untrusted input.
The application must prevent a malicious file from being:
executed as PHP
interpreted as JavaScript
uploaded and executed on the server
used for path traversal
used to overwrite server files
used to inject SQL
used to exhaust server/browser resources without safety limits
G5 --- Good performance
Large CAD/mesh files can contain millions of triangles.
The system must avoid unnecessary memory duplication and provide safe
processing strategies.
Performance must be considered for:
desktop
laptop
mobile
large STL
high triangle-count mesh
large texture images
---
6. Application Information Architecture
The application should have two main user-facing experiences.
6.1 Main Viewer
Suggested route:
``` text
/
```
Purpose:
load and visualize 3D files
inspect models
existing v1.6 workflow
Supported/current/planned formats:
STL
STP
STEP
IGS
IGES
OBJ
SKP
MTL where applicable
3MF planned
other future formats
The existing layout should remain largely unchanged.
Add a clear navigation action such as:
``` text
Try Texture
```
or:
``` text
Texture Studio
```
This button navigates to:
``` text
/texture
```
6.2 Texture Studio
Suggested route:
``` text
/texture
```
Purpose:
load a 3D model
select a texture
apply texture/displacement
adjust projection
preview
mask
optimize mesh
export STL / 3MF
---
7. Navigation / Navbar
The navbar will be updated carefully.
Do not redesign the entire application unnecessarily.
Suggested navigation:
``` text
EVO Viewer

Viewer
Texture
What's New
GitHub
```
Possible secondary/footer links:
``` text
License
Privacy
Support
GitHub
What's New
```
The final labels can be adjusted during UI implementation.
The navigation must feel like a single product, not two unrelated
websites.
---
8. Texture Studio Functional Requirements
8.1 Model Input
Texture Studio should accept supported 3D models.
Initial target:
`.stl`
`.obj`
`.3mf`
`.step`
`.stp`
Compatibility with additional formats may be added when the underlying
viewer/parser supports them safely.
The file picker and drag/drop experience should be consistent with the
main viewer.
---
9. Built-in Texture Library
Provide approximately 24 built-in texture/pattern presets as an
initial target.
Examples based on the reference concept:
basket
brick
bubble
carbon fiber
crystal
dots
grid
grip
hexagon
isogrid
knitting
knurling
leather
noise
stripes
voronoi
weave
wood
additional custom-designed patterns
The final texture list may differ based on available assets and
licensing.
Requirements
Texture thumbnails
Texture names
Active selection state
Fast switching
Seamless/repeatable maps where possible
No unnecessary network request for each interaction
Local asset loading
---
10. Custom Texture Upload
Users must be able to upload their own texture/displacement map.
Example:
``` text
Upload Custom Texture
```
Supported image types should be explicitly allowlisted.
Target:
PNG
JPG/JPEG
WebP
SVG should not be accepted by default unless there is a clear security
reason and safe rasterization process.
Security requirements
Do not trust the file extension alone.
Validate:
extension
MIME type
actual file signature / magic bytes where practical
file size
image dimensions
decompression/memory cost
Do not send the image to the server.
Use browser object URLs or in-memory buffers and revoke them when no
longer needed.
---
11. Texture Smoothing
Provide configurable texture smoothing.
Purpose:
reduce sharp displacement transitions
soften the displacement map
reduce visual artifacts
improve final surface quality
Possible controls:
``` text
Texture Smoothing
```
with a slider or numeric value.
Implementation should prefer GPU/browser-efficient processing where
appropriate.
---
12. Projection Modes
Texture projection must support multiple mapping methods.
Initial target:
12.1 Triplanar
Default projection.
Useful for:
complex models
avoiding obvious UV seams
arbitrary orientations
12.2 Cubic / Box
Projection from multiple box faces.
Should include seam blending.
12.3 Cylindrical
Wrap texture around an axis.
Potential controls:
cylinder axis
cap angle
seam blending
12.4 Spherical
Wrap texture around the model.
12.5 Planar
Axis-based projection:
XY
XZ
YZ
The architecture should allow new projection modes to be added later
without rewriting the entire texture engine.
---
13. UV / Transform Controls
Provide:
Scale U
Scale V
Lock U/V ratio
Offset U
Offset V
Rotation
Reset transform
Auto-fit where appropriate
The controls should be easy to understand for non-technical users.
Avoid exposing unnecessary mathematical complexity in the default UI.
Advanced options may be placed in collapsible sections.
---
14. Displacement Controls
Core controls:
Texture height / depth
Amplitude
Invert
Symmetric displacement
3D preview toggle
Symmetric displacement
Where supported:
middle gray = neutral
lighter pixels = outward displacement
darker pixels = inward displacement
This should preserve the intended center surface more naturally than
one-direction-only displacement.
Safety warning
If texture height becomes too large compared with the model dimensions,
show a warning.
Example:
``` text
Texture height is large compared with the model size.
Geometry overlap or artifacts may occur.
```
Do not silently generate unsafe geometry.
---
15. Masking
Masking is an important advanced feature.
15.1 Angle Mask
Allow users to suppress texture based on surface orientation.
Potential controls:
top face threshold
bottom face threshold
15.2 Surface Mask
Allow users to paint areas.
Modes:
``` text
Exclude
Include Only
```
Possible tools:
brush
adjustable brush radius
face selection
bucket/fill
erase
clear all
The implementation must remain performant on high-triangle meshes.
Do not store unnecessary duplicate arrays for every interaction.
---
16. Smooth Mask Transition
Texture borders should be able to transition smoothly.
Provide:
Linear
S-Curve
Ease-In
Possible controls:
``` text
Transition
Distance
```
This is preferable to a hard binary edge.
---
17. Advanced Features
Advanced functionality should exist, but must not overload the default
interface.
Use a collapsible section such as:
``` text
Advanced
```
Potential features:
Overhang Protection
Optional protection against displacement that creates unwanted downward
movement.
Smooth Bottom
Optionally snap near-bottom vertices to a plane to maintain a clean
print-bed surface.
Preserve Untextured Surfaces
Avoid modifying geometry that has intentionally been excluded from
texturing.
Harvest Flat Faces
During decimation, optionally remove unnecessary flat geometry while
staying within the quality tolerance.
Bake Textures
Allow the current displacement to become the new working mesh.
Example:
``` text
Bake Texture
```
After baking, the user may continue editing.
These features should be introduced only if they can be implemented
without making the primary workflow confusing.
---
18. Mesh Processing
Large textured models can become extremely heavy.
The texture engine should support controlled mesh processing.
18.1 Adaptive Subdivision
Use subdivision only where required for texture detail.
Do not blindly subdivide the entire model to extreme levels.
Set hard safety limits.
18.2 QEM Decimation
Use Quadric Error Metrics or an equivalent safe simplification
algorithm.
Purpose:
reduce triangle count
keep visible shape
reduce memory
improve viewer performance
keep export sizes reasonable
Potential controls:
``` text
Output Triangles
```
and/or:
``` text
Maximum Triangles
```
18.3 Safety Limits
There must be hard limits to avoid browser out-of-memory conditions.
Example concepts:
maximum source triangles
maximum generated triangles
maximum subdivision triangles
maximum texture dimensions
maximum memory-sensitive operation size
Exact limits should be selected based on real browser testing.
Do not claim that every browser/device can safely process a 1 GB STL.
---
19. Large File / Performance Strategy
The project may eventually receive very large files, potentially
hundreds of MB or around 1 GB.
The system must be designed for large files, but must remain honest
about browser hardware limitations.
Required strategies
19.1 Avoid unnecessary copies
Do not create multiple full-size copies of the same:
ArrayBuffer
geometry
vertex arrays
index arrays
19.2 Web Workers
Move expensive CPU operations to Web Workers where practical.
Candidates:
parsing
mesh preprocessing
subdivision
decimation
displacement baking
export preparation
The main UI thread must remain responsive whenever possible.
19.3 GPU Preview
Use WebGL/Three.js for interactive preview where appropriate.
Do not perform expensive geometry rebuilding on every mouse movement if
a cheaper preview is possible.
19.4 LOD / Preview Quality
For extremely heavy models:
Load model.
Detect triangle count.
Create a lighter preview representation.
Use the lighter representation during interaction.
Use higher detail during final processing/export.
19.5 Interaction Optimization
When the user rotates or drags:
prefer simplified/LOD geometry
reduce expensive calculations
avoid rebuilding the full displaced mesh every frame
When interaction stops:
restore appropriate quality
19.6 Progressive processing
Where possible, process in stages and expose progress:
``` text
Loading
Parsing
Preparing mesh
Applying texture
Subdivision
Decimation
Generating export
Writing file
Complete
```
Allow cancellation for long-running operations.
---
20. 3D Viewer Controls
Texture Studio should provide:
Orbit
Pan
Zoom
Reset View
Fit Model
Grid
Axes
Wireframe
Perspective View
Wireframe
Allow toggling between normal shaded rendering and wireframe.
Perspective / Camera
Provide:
``` text
Perspective
```
and, if useful:
``` text
Orthographic
```
Do not make camera controls visually complicated.
---
21. Export
Primary export targets:
``` text
STL
3MF
```
Export controls
Provide:
output format
resolution
output triangle target
quality
filename
Example:
``` text
Resolution
Output Triangles
Export STL
Export 3MF
```
Export safety
Export must happen locally.
The exported file must be generated in the browser and downloaded
directly.
Do not upload the generated model to the server.
---
22. 3MF Support
3MF should be treated as an important future/target format.
Requirements:
import 3MF where supported
export 3MF
use a safe ZIP/3MF parser
protect against decompression bombs
enforce archive/file size limits
reject malformed archives
avoid extracting arbitrary files to the server
All 3MF processing should remain local.
---
23. Undo / Redo
Texture parameter changes should support:
``` text
Undo
Redo
```
The history system should not store full copies of massive meshes for
every slider movement.
Prefer storing compact state/configuration snapshots.
Example state:
``` text
texture
projection
scale
offset
rotation
height
smoothing
mask
advanced settings
```
Only store full geometry snapshots when technically necessary.
---
24. Reset to Default
Provide:
``` text
Reset to Default
```
This should reset:
selected texture
projection
scale
offset
rotation
smoothing
displacement
masks
advanced settings
It should not unnecessarily reload the entire application.
---
25. Theme
Support:
Dark Theme
Light Theme
The existing EVO visual identity should remain consistent.
Theme preference may be persisted locally in browser storage.
No theme setting needs to be stored on the server.
---
26. Internationalization
The application should support multiple languages.
Initial target languages:
English
Dutch
Italian
Spanish
French
German
Potential future languages:
Portuguese
Japanese
Indonesian
others
Do not hardcode user-facing strings throughout JavaScript.
Use an i18n structure such as:
``` text
translations/
```
or a centralized language object.
Example:
``` js
i18n.t('texture.export')
```
The architecture must make adding another language straightforward.
---
27. GitHub / Contribution
Provide a GitHub link in the application.
Possible navbar/footer entry:
``` text
GitHub
```
Possible section:
``` text
Contribute
```
The purpose is to allow users to:
view source
report issues
suggest features
contribute
The repository URL should be configurable rather than scattered through
multiple files.
---
28. Support / About / Legal
Provide accessible pages or dialogs for:
License
Privacy
What's New
Support this tool
GitHub
These should be lightweight and consistent with the main design.
---
29. Privacy
The UI must clearly communicate the local-processing model.
Example:
> Your 3D model and custom texture are processed locally in your
> browser. They are not uploaded to our server for texturing.
This statement must remain accurate.
Important distinction:
The backend may still receive application metadata required by existing
v1.6 functionality, such as counters/history.
Do not claim that absolutely no network request happens if
analytics/API/version calls exist.
---
30. Security Requirements
Security is a mandatory requirement, not an optional improvement.
Modern attackers can use automated tools and AI-assisted workflows to
discover weaknesses. The application must therefore use
defense-in-depth.
30.1 Never trust uploaded files
Every file selected by a user is untrusted.
This applies to:
STL
STEP
STP
IGS
IGES
OBJ
SKP
3MF
MTL
texture images
30.2 Server-side upload protection
If any future feature uploads files to the server:
Required
strict extension allowlist
MIME validation
magic-byte/signature validation where applicable
file size limit
random server-side filename
never use user filename as executable path
path traversal protection
no user-controlled destination paths
store uploads outside executable web directories where possible
disable script execution in upload directories
deny access to sensitive files
delete temporary files
server-side validation even if client-side validation exists
Never allow
``` text
user-uploaded.php
user-uploaded.phtml
user-uploaded.phar
```
to become executable server files.
30.3 Shell upload protection
The application must not treat an arbitrary uploaded file as an
executable resource.
Example threat:
``` text
shell.php
```
must never become executable merely because the user selected it.
The server must not execute uploaded files.
30.4 Client-side file processing
Because the intended architecture is browser-local:
use File / Blob APIs
use object URLs
revoke object URLs after use
do not inject uploaded content as HTML
do not execute uploaded text as JavaScript
do not dynamically create script tags from user files
sanitize filenames before displaying them
30.5 ZIP / 3MF protection
3MF and other archive formats can create
decompression/resource-exhaustion risks.
Implement:
compressed size limits
uncompressed size limits
file count limits
safe path validation
no `../`
no absolute paths
no server-side extraction
cancellation support
memory-aware parsing
30.6 SVG
SVG can contain active content.
Do not accept SVG as a texture by default.
If SVG support is added later:
sanitize it
rasterize safely
prevent script execution
prevent external resource loading
30.7 PHP / API security
Existing APIs must remain protected.
Maintain:
method validation
prepared statements
JSON validation
generic client errors
server-side error logging
CORS restrictions
no database credentials in frontend
no stack traces to users
30.8 SQLite
SQLite database files must never be directly downloadable.
Block:
``` text
*.sqlite
*.sqlite3
*.db
```
from public HTTP access as appropriate.
Continue protecting:
``` text
.env
.sql
.log
.json
.lock
```
and other sensitive configuration files.
30.9 Security headers
Where supported by the hosting environment, configure:
`X-Content-Type-Options: nosniff`
`X-Frame-Options: SAMEORIGIN`
`Referrer-Policy: strict-origin-when-cross-origin`
appropriate Content Security Policy
appropriate Permissions Policy
Do not assume `.htaccess` headers are active on every hosting/proxy
layer. Verify them after deployment.
---
31. Environment Configuration
Introduce environment-based configuration.
Target:
``` text
.env
```
However:
> **Never expose `.env` to the browser.**
A `.env` file is only useful for secrets/configuration if it is read
server-side.
Frontend JavaScript must not contain:
database password
API secret
private API key
server credential
signing secret
If a value is required by browser JavaScript, assume it is public.
Recommended structure
``` text
.env
api/
  config.php
  ...
```
`config.php` reads server-side environment values.
If `.env` must exist inside the web root for hosting reasons, block
direct HTTP access using server configuration.
Prefer storing sensitive configuration outside the public web root when
the hosting environment allows it.
---
32. Routing Requirements
The user does not want ugly visible file-based routing.
Avoid URLs such as:
``` text
/index.html
/texture.html
/index.html?texture=true
```
Preferred:
``` text
/
```
and:
``` text
/texture
```
Potential future routes:
``` text
/whats-new
/license
/privacy
```
The implementation can remain Vanilla HTML/CSS/JS.
A framework is NOT required merely to achieve clean routes.
Use appropriate:
History API
server rewrite
`.htaccess`
static fallback
route-aware application bootstrap
The routing system must not expose backend implementation details.
Users should not need to know that the application uses PHP for API
functionality.
For API endpoints, direct PHP URLs may still exist internally, but they
should be protected and not presented as application pages.
---
33. UI / UX Design Direction
The design should feel:
technical
clean
professional
modern
lightweight
trustworthy
engineering-oriented
Avoid:
excessive gradients
excessive glassmorphism
oversized cards
random AI-generated illustrations
excessive rounded pills
unnecessary animations
generic AI-dashboard appearance
visual clutter
The user specifically does not want an "AI slop" interface.
Buttons
Use subtle:
border
shadow
small glass effect where appropriate
hover state
active state
Do not overuse effects.
Icons
Use a consistent icon system.
Avoid random emoji icons.
Icons should communicate actual actions:
upload
texture
settings
undo
redo
reset
export
GitHub
theme
language
Typography
Use a modern readable font.
Possible choices:
Inter
Manrope
Geist
similar professional sans-serif
Use one primary font family consistently.
---
34. Layout
Do not completely redesign the existing EVO Viewer layout.
Keep the established structure and visual language.
Texture Studio may use:
``` text
Navbar
────────────────────────────────────

Toolbar / File Input

┌───────────────────┬──────────────────────────┐
│                   │                          │
│ Texture Controls  │                          │
│                   │       3D Viewport        │
│ Presets           │                          │
│ Projection       │                          │
│ Displacement     │                          │
│ Transform        │                          │
│ Masking          │                          │
│ Advanced         │                          │
│ Export           │                          │
└───────────────────┴──────────────────────────┘

Status / Progress

Footer
```
Exact placement can follow the existing application design.
---
35. Responsive Design
Must support:
desktop
laptop
tablet
mobile
On smaller screens:
controls become collapsible
sidebar can become a drawer
viewport remains usable
export remains accessible
file upload remains easy
Do not render the full desktop sidebar at unusable mobile widths.
---
36. Accessibility
Minimum requirements:
keyboard-accessible controls
visible focus states
labels for inputs
sufficient contrast
buttons with meaningful accessible names
no color-only status indication
progress/error states readable by screen readers where practical
---
37. Backend Integration
Existing v1.6 backend remains.
Do not rebuild the backend unnecessarily.
Existing services:
``` text
get-counter.php
increment-counter.php
upload-history.php
version-history.php
```
must remain available.
Texture Studio may optionally integrate with the same global
counter/history architecture.
Potential future metadata:
``` text
feature = texture
input_format = STL
output_format = STL
triangle_count
processing_time
```
However, do not store actual model geometry on the server unless a
future requirement explicitly requires it.
---
38. Texture Processing Analytics / Counter
If existing counter functionality is extended to Texture Studio:
keep the same SQLite database
use prepared statements
increment only on meaningful completed actions
do not increment on every slider movement
avoid accidental double increments
Potential event:
``` text
Texture Export Completed
```
is a more appropriate counter event than:
``` text
Texture slider changed
```
---
39. Error Handling
Errors should be understandable.
Examples:
Invalid model
``` text
Unable to read this 3D file.
The file may be unsupported or corrupted.
```
Too large
``` text
This model is too large for safe browser processing on this device.
Try a simplified model or lower the output quality.
```
Too many triangles
``` text
The model contains too many triangles for the selected operation.
Reduce the mesh complexity and try again.
```
Invalid texture
``` text
This image cannot be used as a texture.
Please choose a supported PNG, JPG or WebP image.
```
Export failure
``` text
Export could not be completed.
Your original model has not been modified.
```
Never expose:
SQL errors
filesystem paths
PHP stack traces
internal server configuration
API credentials
---
40. Loading / Progress UX
Long operations must show progress.
Example:
``` text
Preparing model...       20%
Applying texture...     45%
Optimizing mesh...       70%
Generating export...     90%
Complete                 100%
```
Provide:
``` text
Cancel
```
where the underlying operation supports cancellation.
Avoid indefinite spinners with no status.
---
41. Performance Acceptance Criteria
The implementation should be tested with increasingly complex models.
Test classes:
Small
``` text
< 100k triangles
```
Medium
``` text
100k – 1M triangles
```
Large
``` text
1M – 5M triangles
```
Very Large
``` text
5M+ triangles
```
The actual safe limits must be determined from browser/device testing.
The system must not claim unlimited file size.
A 1 GB STL is a performance target/challenge, not a guarantee that every
device can process it.
---
42. Security Acceptance Criteria
Before release:
[ ] `.env` cannot be downloaded
[ ] SQLite database cannot be downloaded
[ ] PHP source cannot be downloaded as source code
[ ] directory listing disabled
[ ] `.git` inaccessible
[ ] sensitive documentation inaccessible where appropriate
[ ] upload directories cannot execute PHP
[ ] arbitrary extensions rejected
[ ] MIME validation implemented
[ ] file size limits implemented
[ ] archive safety implemented for 3MF
[ ] path traversal blocked
[ ] user filename sanitized
[ ] SQL uses prepared statements
[ ] API methods validated
[ ] generic API errors
[ ] security headers verified
[ ] no secrets in frontend JavaScript
[ ] no model/texture upload to server during local workflow
[ ] no dynamic execution of uploaded files
[ ] no unsafe HTML injection from filenames/metadata
---
43. Functional Acceptance Criteria
Main Viewer
[ ] Existing v1.6 viewer still loads.
[ ] Existing supported 3D formats still work.
[ ] Reset View still works.
[ ] Opening another model replaces the active model correctly.
[ ] Existing recent/history behavior remains functional.
[ ] Existing APIs remain functional.
[ ] SQLite counter remains functional.
Texture Studio
[ ] `/texture` opens directly.
[ ] Model can be loaded.
[ ] Built-in texture presets are selectable.
[ ] Custom texture can be loaded.
[ ] Texture smoothing works.
[ ] Triplanar projection works.
[ ] Box/Cubic projection works.
[ ] Cylindrical projection works.
[ ] Spherical projection works.
[ ] Planar projection works.
[ ] Transform controls work.
[ ] Displacement height works.
[ ] Symmetric displacement works.
[ ] Wireframe works.
[ ] Perspective view works.
[ ] Masking works.
[ ] Advanced options work where implemented.
[ ] Undo works.
[ ] Redo works.
[ ] Reset to Default works.
[ ] STL export works.
[ ] 3MF export works.
[ ] Output triangle control works.
[ ] Resolution control works.
[ ] Processing happens locally.
[ ] No model is uploaded during texture processing.
---
44. Deployment Acceptance Criteria
After deployment:
Routing
``` text
/
```
opens the main viewer.
``` text
/texture
```
opens Texture Studio.
Refreshing `/texture` must not return a broken route or raw `index.html`
content.
Security
Sensitive files must not be accessible.
Examples:
``` text
/.env
/.git/
/api/database.sqlite
/api/db-config.php
```
must not expose sensitive content.
API
Existing API endpoints must still work.
HTTPS
The deployed site must use HTTPS.
---
45. Development Rules for AI / Antigravity
This section is especially important.
Rule 1 --- Inspect before changing
Before modifying code:
Inspect the current v1.6 project.
Inspect `ctxV1.7`.
Understand the current routing.
Understand the current API.
Understand the existing `.htaccess`.
Understand the current asset structure.
Do not blindly replace the existing application.
Rule 2 --- Preserve v1.6
Do not rewrite the entire project just because the new feature is large.
Prefer incremental changes.
Rule 3 --- `ctxV1.7` is reference only
Never treat:
``` text
ctxV1.7/
```
as the final production folder.
Do not modify it unless explicitly requested.
Rule 4 --- Avoid unnecessary framework migration
The existing project uses Vanilla JS/CSS/HTML.
Do not migrate to React, Vue, Next.js, Vite, etc. unless explicitly
requested.
Rule 5 --- Do not remove working backend features
Do not remove:
SQLite
counter
increment API
history API
version API
security rules
Rule 6 --- Do not expose secrets
Never put `.env` values into frontend code.
Rule 7 --- Security before convenience
Any file-processing implementation must assume malicious input.
Rule 8 --- Performance before visual complexity
Do not add expensive effects that make the 3D viewport slower.
Rule 9 --- Avoid AI-slop UI
The interface must be restrained and purposeful.
Rule 10 --- Test after each major change
Do not make 20 unrelated changes and then attempt debugging.
---
46. Suggested Implementation Phases
Phase 1 --- Audit
inspect v1.6
inspect `ctxV1.7`
identify reusable logic
identify broken logic
document differences
Phase 2 --- Routing
Implement:
``` text
/
 /texture
```
without breaking the existing viewer.
Phase 3 --- Texture UI
Implement:
texture presets
custom upload
projection
transform
displacement
preview
export controls
Phase 4 --- Texture Engine
Implement/fix:
texture sampling
projection
displacement
masking
subdivision
decimation
export
Phase 5 --- Performance
Add:
Web Workers where appropriate
LOD/preview strategy
triangle safety limits
memory-conscious processing
cancellation
progress reporting
Phase 6 --- Security
Audit:
file validation
archive handling
PHP APIs
`.env`
`.htaccess`
routing
sensitive files
security headers
Phase 7 --- i18n / Theme
Add:
English
Dutch
Italian
Spanish
French
German
dark/light theme
Phase 8 --- Polish
Add:
GitHub
License
Privacy
What's New
Support
responsive improvements
accessibility
final UI polish
Phase 9 --- Regression Testing
Retest all v1.6 functionality.
---
47. Definition of Done
The v1.7 Texture Studio is considered complete only when:
Existing v1.6 viewer still works.
`/texture` works as a clean route.
Texture presets work.
Custom textures work.
Projection modes work.
Displacement works.
Transform controls work.
Masking works at an acceptable performance level.
Large-model processing has safety limits.
STL export works.
3MF export works.
Undo/redo works.
Reset works.
Dark/light theme works.
Required languages are available.
GitHub/License/Privacy/What's New/Support are accessible.
Existing SQLite counter and APIs still work.
No sensitive configuration is exposed.
Uploaded files cannot become executable server files.
`.env` is protected.
SQLite is protected.
Directory listing is disabled.
Security headers have been verified on the actual deployment.
No model or texture is uploaded during local processing.
Performance is acceptable for tested model sizes.
`ctxV1.7` remains untouched as the reference folder.
Production implementation is clearly separated from the reference
implementation.
---
48. Non-Goals
The following are NOT required unless explicitly requested later:
user accounts
cloud model storage
cloud rendering
server-side mesh processing
AI-generated textures
mandatory database storage of user models
mandatory analytics
online collaboration
full CAD editing suite
conversion of the entire application to a frontend framework
---
49. Final Product Direction
EVO Web 3D Viewer should evolve from a simple 3D file viewer into a
lightweight browser-based 3D visualization and texturing tool.
The architecture should remain:
``` text
Browser
  │
  ├── Main Viewer
  │
  ├── Texture Studio
  │
  ├── Local 3D Processing
  │
  ├── Local Texture Processing
  │
  └── Local Export
          │
          ▼
       Download
```
The backend remains limited to application services such as:
``` text
Browser
   │
   └── PHP API
         │
         └── SQLite
              ├── Counter
              ├── History
              └── Version information
```
The server should not become the processing engine for user models.
The key principles are:
> **Local-first. Secure-by-default. Performance-conscious. Clean UI. No
> unnecessary framework migration. Preserve v1.6.**
---
50. Reference Summary for Antigravity
When implementing this PRD, keep these facts in mind:
Current production baseline is EVO Web 3D Viewer v1.6.
The new feature is v1.7 Texture Studio.
`ctxV1.7` already contains a rough/full Texture implementation.
`ctxV1.7` is REFERENCE ONLY.
Do not modify `ctxV1.7`.
Build/fix the production feature elsewhere.
Existing v1.6 layout should largely remain.
Add a navbar/button to enter Texture Studio.
Preferred Texture route: `/texture`.
Processing should happen locally in the browser.
Models and custom texture images should not be uploaded for
processing.
Existing SQLite/counter/history APIs must remain.
Security is mandatory.
`.env` must never be exposed to the browser.
Uploaded files must never become executable server files.
3MF/archive processing needs resource and path safety.
Large models need memory/performance protection.
Use workers/LOD/decimation/progressive processing where appropriate.
Do not promise unlimited 1 GB processing; implement safe large-file
behavior based on device limits.
UI should be clean, professional and restrained.
Avoid generic AI-generated/AI-slop visual design.
Support dark/light theme.
Support English, Dutch, Italian, Spanish, French and German
initially.
Include Undo/Redo and Reset to Default.
Include wireframe and perspective view.
Include STL and 3MF export.
Include resolution and output triangle controls.
Include GitHub, License, Privacy, What's New and Support.
Test both local development and actual deployment.
Do not expose implementation details such as `index.html` as the
user-facing route.