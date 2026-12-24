#!/usr/bin/env bash
# Put %folio on ~nosfyl (GroundSeg docker container "nosfyl" on `ssh native`).
# It is public as a page, at /folio. The desk is not published: no other ship can install it.
#   ./deploy/nosfyl.sh            first time: create desk, mount, copy, commit, install
#   ./deploy/nosfyl.sh update     copy the committed desk/ from git HEAD and commit
set -euo pipefail
cd "$(dirname "$0")/.."
run() {
  echo "· $1"
  ssh native "sudo docker exec -i nosfyl sh -c 'cat > /tmp/folio-$1.hoon'" < "deploy/$1.hoon"
  ssh native "sudo docker exec nosfyl click -b urbit -kp -i /tmp/folio-$1.hoon /urbit/nosfyl"
}
case "${1:-}" in
  update) ;;
  *) run newdesk; sleep 3; run mount; sleep 3 ;;
esac
echo "· copying desk/ at git HEAD"
git archive HEAD:desk | ssh native 'sudo docker exec -i nosfyl tar -C /urbit/nosfyl/folio -xf -'
run commit; sleep 15
[ "${1:-}" = update ] || { run install; sleep 20; }
echo "· done"
