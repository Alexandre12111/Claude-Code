#!/bin/bash
# usage : pousser.sh "message"  -> enregistre aurea-media/creations et pousse sur aurea-media ET sur la branche de la session.
# La session redémarre depuis claude/focused-allen-8zkxkg : si cette branche manque sur GitHub, plus aucune tâche programmée ne part (panne du 31/12 au 01/01).
cd "$(git -C "$(dirname "$0")" rev-parse --show-toplevel)" && git add aurea-media/creations || exit 1
git diff --cached --quiet || git commit -q -m "$1" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01BJvGcBBW2W8s3a2az5oCD2"
git push -q origin HEAD:aurea-media HEAD:claude/focused-allen-8zkxkg 2>&1 | grep -v "^remote:"; git fetch -q origin aurea-media claude/focused-allen-8zkxkg
echo "non poussés : $(git log --oneline origin/aurea-media..HEAD | wc -l) et $(git log --oneline origin/claude/focused-allen-8zkxkg..HEAD | wc -l), fichiers en attente : $(git status --short | wc -l)"
