// Matched by exact origin plus path prefix, never by bare string prefix:
// `https://tailwindcss.com` as a prefix would otherwise admit
// `https://tailwindcss.com.attacker.invalid/x`.
const allowedInformationalUrls = [
  'http://www.w3.org/2000/svg',
  'http://www.w3.org/1998/Math/MathML',
  'http://www.w3.org/1999/xlink',
  'http://www.w3.org/XML/1998/namespace',
  'https://react.dev/errors/',
  'https://tailwindcss.com',
];

function isAllowedUrl(candidate) {
  let url;
  try {
    url = new URL(candidate);
  } catch {
    return false;
  }
  return allowedInformationalUrls.some((allowed) => {
    let allowedUrl;
    try {
      allowedUrl = new URL(allowed);
    } catch {
      return false;
    }
    if (url.origin !== allowedUrl.origin) return false;
    if (allowedUrl.pathname === '/') return true;
    // Normalized pathname comparison, so `..` cannot escape the allowed prefix.
    return (
      url.pathname === allowedUrl.pathname ||
      url.pathname.startsWith(
        allowedUrl.pathname.endsWith('/')
          ? allowedUrl.pathname
          : `${allowedUrl.pathname}/`,
      )
    );
  });
}

export function scanRuntimeText(path, source) {
  const findings = [];
  const urls = source.match(/https?:\/\/[^\s'"`<>()\\]+/gu) ?? [];
  for (const url of urls) {
    if (!isAllowedUrl(url)) {
      findings.push({code: 'REMOTE_RUNTIME_URL', path, detail: url});
    }
  }
  // `Function('…')` without `new` is equally dynamic code execution, and is
  // what tools/verification/boundaries.mjs already rejects in source.
  if (/\beval\s*\(|\b(?:new\s+)?Function\s*\(/u.test(source)) {
    findings.push({code: 'EXECUTABLE_CODE', path, detail: 'dynamic code'});
  }
  // Straight-quoted, backtick and unquoted values all count as a leaked secret.
  if (
    /\b(?:api[_-]?key|secret|access[_-]?token)\b\s*[:=]\s*(?:['"`][^'"`]{4,}['"`]|[A-Za-z0-9_\-./+=]{8,})/iu.test(
      source,
    )
  ) {
    findings.push({
      code: 'SECRET_PATTERN',
      path,
      detail: 'credential-like value',
    });
  }
  return findings;
}
