# { "Depends": "py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6" }

from genlayer import *
from dataclasses import dataclass
import json
import typing

@allow_storage
@dataclass
class ScriptEntry:
    title: str
    content: str
    last_updated: u64
    category: str

class ScriptManager(gl.Contract):
    scripts: TreeMap[str, ScriptEntry]
    owner: Address

    def __init__(self):
        self.owner = gl.message.sender_address
        # Initialize some categories
        categories = ["Politics", "Sports", "Finance", "Entertainment", "Comedy"]
        for cat in categories:
            self.scripts[cat] = ScriptEntry(
                title=f"Welcome to {cat} Scripts",
                content=f"No script generated yet for {cat}. Request an update to see the power of GenLayer AI consensus.",
                last_updated=u64(0),
                category=cat
            )

    @gl.public.view
    def get_script(self, category: str) -> ScriptEntry:
        if category not in self.scripts:
             raise gl.vm.UserError("Category not found")
        return self.scripts[category]

    @gl.public.view
    def get_all_categories(self) -> DynArray[str]:
        res = DynArray[str]()
        for k in self.scripts.keys():
            res.append(k)
        return res

    @gl.public.write
    def update_script(self, category: str) -> None:
        if category not in self.scripts:
            raise gl.vm.UserError("Invalid category")
        
        # In a real scenario, we'd fetch actual news URLs
        # For this demo, we'll search for the category topics
        search_urls = {
            "Politics": "https://www.bbc.com/news/politics",
            "Sports": "https://www.espn.com",
            "Finance": "https://finance.yahoo.com",
            "Entertainment": "https://www.variety.com",
            "Comedy": "https://www.theonion.com" # Just for fun
        }
        
        url = search_urls.get(category, "https://www.google.com/search?q=" + category + "+latest+news")

        def leader_fn():
            # Step 1: Fetch source data
            # Use web render to get more readable content
            try:
                web_content = gl.nondet.web.render(url, mode='html')
                # A lot of content might be too big for a single prompt, so we could truncate or just use it
                # For more robustness, we usually extract text
            except:
                web_content = f"Latest news about {category}"

            # Step 2: Prompt for script generation
            prompt = f"""
            You are a professional video script writer for content creators.
            Based on the following news content or the general theme of '{category}', 
            write a high-engagement 1-minute video script.
            
            Source info: {web_content[:2000]} 

            Respond ONLY with a JSON object:
            {{
                "title": "A catchy title for the video",
                "content": "The actual script with Speaker notes like [Intro], [Scene 1], etc."
            }}
            """
            
            result = gl.nondet.exec_prompt(prompt, response_format="json")
            return result

        def validator_fn(leader_res) -> bool:
            if not isinstance(leader_res, gl.vm.Return):
                return False
            
            # The comparative principle can also be used here, but we'll do a simple semantic check or just trust if it matches the format
            # For high trust, we use LLM-based comparison
            leader_data = leader_res.calldata
            
            if not isinstance(leader_data, dict) or "title" not in leader_data or "content" not in leader_data:
                return False
            
            # Re-running on validator to see if we get a "sensible" result
            # In GenLayer, we can use gl.eq_principle.prompt_comparative inside or outside
            # But let's use the explicit check pattern
            
            my_res = leader_fn()
            # We check if both scripts are about the same category and not empty
            return len(my_res.get("content", "")) > 100 and len(leader_data.get("content", "")) > 100

        # We use strict_eq or run_nondet_unsafe
        # For scripts, strict equality is hard, so we use comparative
        
        # result = gl.vm.run_nondet_unsafe(leader_fn, validator_fn)
        
        # Better: Use prompt_comparative for high trust consensus on subjective content
        result = gl.eq_principle.prompt_comparative(
            leader_fn,
            principle=f"The script must be relevant to {category} and follow the requested JSON format. Titles should be similar in tone."
        )

        self.scripts[category] = ScriptEntry(
            title=result["title"],
            content=result["content"],
            last_updated=u64(gl.message.chain_id), # Using chain_id as a dummy timestamp placeholder if time isn't available
            category=category
        )
