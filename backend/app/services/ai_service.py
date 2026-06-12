from app.config import get_settings
import re

settings = get_settings()


def _call_groq(prompt: str) -> str:
    """Call Groq API with the given prompt. Falls back to a mock response if no API key."""
    if not settings.GROQ_API_KEY:
        return _mock_response(prompt)

    try:
        from groq import Groq

        client = Groq(api_key=settings.GROQ_API_KEY)
        chat_completion = client.chat.completions.create(
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are an expert Vedic astrology assistant helping an astrologer manage their practice. "
                        "Provide concise, professional, and insightful responses. "
                        "Use astrological terminology appropriately. Format your responses in clean markdown."
                    ),
                },
                {"role": "user", "content": prompt},
            ],
            model="llama-3.1-8b-instant",
            temperature=0.7,
            max_tokens=1024,
        )
        return chat_completion.choices[0].message.content
    except Exception as e:
        return f"AI service temporarily unavailable. Error: {str(e)}"


def _mock_response(prompt: str) -> str:
    """Generate a realistic mock response when no Groq API key is configured."""
    prompt_lower = prompt.lower()

    if "summary" in prompt_lower or "summarize" in prompt_lower:
        return (
            "## Consultation Summary\n\n"
            "**Key Observations:**\n"
            "- Client's natal chart shows strong planetary influences in the 7th and 10th houses\n"
            "- Saturn transit through the ascendant indicates a period of transformation\n"
            "- Jupiter's aspect on the 9th house suggests favorable spiritual growth\n\n"
            "**Remedies Discussed:**\n"
            "- Wearing a Yellow Sapphire (Pukhraj) for Jupiter strengthening\n"
            "- Chanting Shani mantra on Saturdays\n"
            "- Performing Rudrabhishek for overall planetary balance\n\n"
            "**Next Steps:** Schedule follow-up after the upcoming Shani transit period."
        )
    elif "brief" in prompt_lower or "overview" in prompt_lower:
        return (
            "## Client Brief\n\n"
            "**Astrological Profile:**\n"
            "- Birth chart indicates a strong influence of Mars and Venus\n"
            "- Rahu-Ketu axis currently active — key life transitions expected\n"
            "- Dasha period: Currently in Jupiter Mahadasha, favorable for growth\n\n"
            "**Previous Consultation Highlights:**\n"
            "- Career guidance was the primary concern\n"
            "- Gemstone recommendation (Emerald) was provided\n"
            "- Client reported positive changes after following remedies\n\n"
            "**Prepare For:** Discuss upcoming Rahu transit effects and career opportunities."
        )
    elif "follow" in prompt_lower or "reminder" in prompt_lower:
        return (
            "## Follow-Up Suggestions\n\n"
            "1. **2-Week Check-in:** Verify if the client has started wearing the recommended gemstone\n"
            "2. **Next Month:** Review effects of the current planetary transit on career matters\n"
            "3. **Quarterly Review:** Full chart analysis after the Shani transit completion\n\n"
            "**Recommended Remedies to Track:**\n"
            "- Daily Hanuman Chalisa recitation (morning)\n"
            "- Donate mustard oil on Saturdays\n"
            "- Wear 7-Mukhi Rudraksha for Saturn pacification"
        )
    elif "kundali" in prompt_lower or "born on" in prompt_lower:
        # Extract name if present
        name_match = re.search(r"for ([A-Za-z\s]+) born on", prompt)
        name = name_match.group(1).strip() if name_match else "the Client"
        return (
            f"## Kundali AI Insights for {name}\n\n"
            "**Planetary Positions:**\n"
            "- Sun is strongly placed, indicating excellent leadership qualities and vitality.\n"
            "- Moon sign suggests deep emotional depth and strong intuition.\n\n"
            "**Life Predictions based on Birth Chart:**\n"
            "- The chart indicates an upcoming favorable period for career growth and wealth accumulation.\n"
            "- Focus on spiritual practices for mental peace during the current planetary dashas.\n\n"
            "**Recommended Remedies:**\n"
            "- Offer water to the Sun daily in the morning.\n"
            "- Wear a silver ring on the right hand to pacify lunar fluctuations."
        )
    else:
        return (
            "## Astrological Insights\n\n"
            "**Common Patterns Observed:**\n"
            "- 60% of recent clients have Saturn-related concerns\n"
            "- Career and relationship queries dominate consultations\n"
            "- Gemstone recommendations have shown positive feedback in 80% of cases\n\n"
            "**Trending Planetary Events:**\n"
            "- Upcoming Jupiter transit may affect many clients' financial houses\n"
            "- Rahu transit changes expected — prepare updated guidance\n\n"
            "**Recommendation:** Consider hosting a group session on Saturn remedies."
        )


def summarize_consultation(notes: str) -> str:
    prompt = (
        f"Summarize the following astrology consultation notes into a structured summary. "
        f"Include key observations, remedies discussed, and recommended next steps:\n\n{notes}"
    )
    return _call_groq(prompt)


def generate_client_brief(client_info: dict) -> str:
    prompt = (
        f"Generate a pre-session brief for an astrology client with the following details:\n"
        f"Name: {client_info.get('name', 'N/A')}\n"
        f"Date of Birth: {client_info.get('dob', 'N/A')}\n"
        f"Birth Time: {client_info.get('birth_time', 'N/A')}\n"
        f"Birth Place: {client_info.get('birth_place', 'N/A')}\n"
        f"Previous Notes: {client_info.get('notes', 'No previous notes')}\n\n"
        f"Provide an overview of their astrological profile and what to prepare for the session."
    )
    return _call_groq(prompt)


def suggest_followup(consultation_notes: str, client_name: str) -> str:
    prompt = (
        f"Based on the following consultation notes for client '{client_name}', "
        f"suggest follow-up actions, recommended remedies to track, and ideal timing "
        f"for the next session:\n\n{consultation_notes}"
    )
    return _call_groq(prompt)


def extract_insights(all_notes: str) -> str:
    prompt = (
        f"Analyze the following collection of astrology consultation notes from multiple clients. "
        f"Extract common patterns, trending concerns, and actionable insights for the astrologer:\n\n{all_notes}"
    )
    return _call_groq(prompt)


def generate_kundali_insights(client_info: dict) -> str:
    prompt = (
        f"Act as an expert Vedic Astrologer (like Kundali GPT). Analyze the astrological profile "
        f"for {client_info.get('name', 'N/A')} born on {client_info.get('dob', 'N/A')} at {client_info.get('birth_time', 'N/A')} "
        f"in {client_info.get('birth_place', 'N/A')}. "
        f"Provide personalized Kundali (birth chart) insights, planetary positions, predictions, and remedies."
    )
    return _call_groq(prompt)
