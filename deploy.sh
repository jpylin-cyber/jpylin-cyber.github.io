#!/usr/bin/env bash
# 제주 JK 냉난방 홈페이지 → GitHub Pages 배포 스크립트
# 사용: ./deploy.sh <repo-name>   예) ./deploy.sh jpylin-cyber.github.io
set -u
OWNER="jpylin-cyber"
REPO="${1:-jpylin-cyber.github.io}"
DIR="$(cd "$(dirname "$0")" && pwd)"

echo "== 1) 저장소 확인 =="
if ! gh api "repos/$OWNER/$REPO" --jq '.full_name + " | private=" + (.private|tostring)' 2>/dev/null; then
  echo "!! 저장소 $OWNER/$REPO 가 없습니다. 먼저 GitHub에서 저장소를 만들어 주세요."
  exit 1
fi

echo "== 2) 푸시 =="
cd "$DIR" || exit 1
git remote remove origin 2>/dev/null
git remote add origin "https://github.com/$OWNER/$REPO.git"
git branch -M main
git push -u origin main --force

echo "== 3) GitHub Pages 켜기 =="
gh api -X POST "repos/$OWNER/$REPO/pages" -f 'source[branch]=main' -f 'source[path]=/' 2>&1 \
  || gh api -X PUT "repos/$OWNER/$REPO/pages" -f 'source[branch]=main' -f 'source[path]=/' 2>&1
gh api "repos/$OWNER/$REPO/pages" --jq '{url:.html_url,status:.status,branch:.source.branch,path:.source.path}' 2>&1

echo "== 4) 빌드 대기 =="
for i in $(seq 1 40); do
  S=$(gh api "repos/$OWNER/$REPO/pages/builds/latest" --jq '.status' 2>/dev/null)
  echo "  [$i] status=$S"
  [ "$S" = "built" ] && break
  sleep 15
done

echo "== 5) 라이브 URL 확인 =="
if [ "$REPO" = "$OWNER.github.io" ]; then BASE="https://$OWNER.github.io/"; else BASE="https://$OWNER.github.io/$REPO/"; fi
echo "BASE=$BASE"
for p in "" sales.html install-move.html cleaning.html assets/jk-logo.png; do
  code=$(curl -s -o /dev/null -w '%{http_code}' -L "$BASE$p")
  echo "  $code  $BASE$p"
done
