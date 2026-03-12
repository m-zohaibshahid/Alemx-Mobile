### 1) Move the project to a path without spaces

```# pick a clean path (no spaces)
mkdir -p ~/dev
rsync -a "/Users/tm/2025 Personal/AlemX/CodeBase/alemx-mobile/" ~/dev/alemx-mobile/

# or, if it's a git repo:
# cd ~/dev && git clone <repo> alemx-mobile

cd ~/dev/alemx-mobile
```
###2) Ensure your rbenv Ruby is active


```rbenv local 3.3.5
ruby -v        # should show 3.3.5
which ruby     # should be ~/.rbenv/versions/3.3.5/...```