import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))

from make_subtitles import build_ass, format_ass_time  # noqa: E402

SIZE = {"width": 1080, "height": 1920, "fontSize": 136, "marginV": 0}


def lines(words, total=10.0, **options):
    text = build_ass(words, SIZE, total, **options)
    return [line for line in text.splitlines() if line.startswith("Dialogue:")]


class SubtitleTest(unittest.TestCase):
    def test_times_are_rounded_to_centiseconds(self):
        self.assertEqual(format_ass_time(0), "0:00:00.00")
        self.assertEqual(format_ass_time(1.996), "0:00:02.00")
        self.assertEqual(format_ass_time(59.999), "0:01:00.00")
        self.assertEqual(format_ass_time(3725.5), "1:02:05.50")

    def test_a_word_stays_until_the_next_one(self):
        first, second = lines([
            {"word": "Hello", "start": 0.5, "end": 0.9},
            {"word": "there", "start": 1.0, "end": 1.4},
        ])

        self.assertIn("0:00:00.50,0:00:01.00", first)
        self.assertTrue(second.endswith("THERE"))

    def test_a_word_goes_away_in_a_long_pause(self):
        first, _ = lines([
            {"word": "Wait", "start": 0.0, "end": 0.4},
            {"word": "now", "start": 2.0, "end": 2.4},
        ])

        self.assertIn("0:00:00.00,0:00:00.40", first)
        self.assertIn(r"\t(300,400,\fscx0\fscy0)", first)

    def test_keywords_have_their_own_style(self):
        line, = lines([{"word": "gold", "start": 0.0, "end": 0.4, "highlight": True}])

        self.assertIn(",Highlight,", line)

    def test_words_after_the_end_are_left_out(self):
        self.assertEqual(lines([{"word": "late", "start": 3.0, "end": 3.4}], total=2.0), [])

    def test_the_font_can_be_chosen(self):
        self.assertIn("Style: Default,Bangers,136", build_ass([], SIZE, 1.0, font="Bangers"))


if __name__ == "__main__":
    unittest.main()
