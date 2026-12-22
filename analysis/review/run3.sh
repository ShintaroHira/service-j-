#!/bin/bash
# Extra-width layout + pixel comparisons and the full computed-style pass, one browser at a time.
set -u
A="/home/ari/Documents/service(j)/analysis"
R="$A/review/out"
mkdir -p $R/pix
export UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
W=1920,1280,1024,768,600,430,375
PAGES="/ /contact /download /contact/thanks /download/thanks /zz-review-404"
name() { [ "$1" = "/" ] && echo home || echo "$1" | sed 's#^/##; s#/#-#g'; }

echo "== specs $(date +%T)"
for p in $PAGES; do n=$(name $p)
  node "$A/tools/spec.cjs" "https://komikomi-service.com$p" $R/spec-live-$n.json $W || echo "FAILED spec live $p"
  node "$A/tools/spec.cjs" "http://localhost:3100$p" $R/spec-local-$n.json $W || echo "FAILED spec local $p"
done

echo "== pixels $(date +%T)"
cd "$A"
for p in $PAGES; do
  node tools/pixdiff.mjs $p 1920,1280,768,375 $R/pix http://localhost:3100 || echo "FAILED pixdiff $p"
done

echo "== full styles $(date +%T)"
cd "$A/review"
for p in $PAGES; do n=$(name $p)
  node fullstyle.cjs https://komikomi-service.com $p $R/full-live-$n.json 1440,390 || echo "FAILED full live $p"
  node fullstyle.cjs http://localhost:3100 $p $R/full-local-$n.json 1440,390 || echo "FAILED full local $p"
done
for p in /contact /download; do n=$(name $p)
  node fullstyle.cjs https://komikomi-service.com $p $R/full-live-$n-filled.json 1440,390 filled || echo "FAILED filled live $p"
  node fullstyle.cjs http://localhost:3100 $p $R/full-local-$n-filled.json 1440,390 filled || echo "FAILED filled local $p"
done
echo "== done $(date +%T)"
