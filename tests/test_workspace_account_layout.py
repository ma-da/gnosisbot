import unittest
from pathlib import Path
from html.parser import HTMLParser
ROOT=Path(__file__).resolve().parents[1]/'app/static'
class AccountWorkspaceLayout(unittest.TestCase):
    def test_account_structure_preserved(self):
        class P(HTMLParser):
            def __init__(self):super().__init__();self.ids=[];self.styles=[]
            def handle_starttag(self,tag,attrs):
                a=dict(attrs)
                if 'id' in a:self.ids.append(a['id'])
                if tag=='link' and a.get('rel')=='stylesheet':self.styles.append(a['href'].split('?')[0])
        html=(ROOT/'account.html').read_text();p=P();p.feed(html)
        self.assertEqual(len(p.ids),len(set(p.ids)))
        self.assertEqual(p.styles,['/assets/css/style.css','/assets/css/account.css'])
        for x in ('gnosis-private-workspace','gnosis-private-dialog','gnosis-soul-assignments','gnosis-soul-bounties','gnosis-hub-activity-title','gnosis-robot-list'):
            self.assertIn(x,p.ids)
        self.assertLess(html.index('id="gnosis-private-workspace"'),html.index('id="gnosis-soul-assignments"'))
        self.assertIn('account-workspace-profile.js',html)
        self.assertIn('.gnosis-private-dialog',(ROOT/'css/account.css').read_text())
    def test_no_private_content_upload_code(self):
        for p in ('account-workspace-profile.js','workspace/profile.js','workspace/ai-context.js'):
            text=(ROOT/'js'/p).read_text();self.assertNotIn('fetch(',text);self.assertNotIn('XMLHttpRequest',text);self.assertNotIn('sendBeacon',text)
if __name__=='__main__':unittest.main()
