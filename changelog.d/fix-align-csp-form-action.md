### Security

- The content security policy now blocks all form submissions (`form-action 'none'`), since the
  site has no forms (jwh3times/holland-vip#364).
- The build and the live-site check now fail when the policy contains a directive the site does
  not declare, such as `worker-src`, or when `X-DNS-Prefetch-Control` is missing or not `on`
  (jwh3times/holland-vip#364).
